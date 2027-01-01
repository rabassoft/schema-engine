const { chromium, expect } = require('@playwright/test');
const { build } = require('esbuild');
(async () => {
  const browser = await chromium.launch();
  try {
    const js = (
      await build({
        stdin: {
          contents: `
 import '@angular/compiler';
 import { Component,signal } from '@angular/core';
 import {bootstrapApplication} from '@angular/platform-browser';
 import {SchemaFormDirective,provideSchemaEngineAngularNative,revealField} from '@rabassoft/schema-engine-angular';
 import {compileFormDefinition,locateField} from '@rabassoft/schema-engine';
 const schema={type:'object',properties:{a:{type:'string'},b:{type:'number'}}};
 const panels=(kind,id,children)=>({kind,id,label:id,panels:children.map((child,i)=>({kind:'panel',id:id+i,label:id+i,children:[child]}))});
 const {definition}=compileFormDefinition({schema,uiSchema:{presentation:[panels('tabs','t',['a',panels('accordion','x',['b'])])]}});
 class App{
  config={formId:'browser',schema,definition,value:{},baselineValue:{},locale:'es-ES',validator:{validate:()=>({valid:false,issues:[{path:['b'],code:'required',parameters:{},fallbackMessage:'Required'}]})}};
  seen=signal('');writes=signal(0);
  async go(editor){
   const snapshot=editor.snapshot();
   const issue=editor.parseErrors()[0]??snapshot.fields[1].issues[0];
   this.seen.set((await revealField(editor,locateField(snapshot,issue.path))).status);
  }
 }
 Component({selector:'app-root',imports:[SchemaFormDirective],template:'<button id="jump" (click)="go(editor)">Go</button><div style="height:140vh"></div><form #editor="schemaForm" [schemaForm]="config" (schemaOperation)="writes.set(writes()+1)"></form><p>{{seen()}}/{{editor.parseErrors().length}}/{{writes()}}</p>'})(App);
 bootstrapApplication(App,{providers:[provideSchemaEngineAngularNative()]});
 `,
          resolveDir: process.cwd(),
        },
        bundle: true,
        format: 'iife',
        write: false,
      })
    ).outputFiles[0].text;
    const page = await browser.newPage();
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on('pageerror', (e) => {
      errors.push(String(e));
      console.error(e);
    });
    page.on('console', (m) => {
      if (m.type() === 'error') {
        errors.push(m.text());
        console.error(m.text());
      }
    });
    await page.setContent('<app-root></app-root>');
    await page.addScriptTag({ content: js });
    const field = page.locator('input').last();
    const button = page.locator('#jump');
    await expect(page.locator('input')).toHaveCount(2);
    const completed = new Set();
    for (let i = 0; i < 2; ++i) {
      await expect(field).toBeHidden();
      await button.focus();
      await page.keyboard.press('Enter');
      await expect(field).toBeFocused();
      await expect(field).toBeInViewport();
      await expect(page.locator('p')).toHaveText('focused/' + i + '/0');
      completed.add(i);
      if (i === 0) {
        await field.pressSequentially('abc', { delay: 30 });
        await field.press('Tab');
        await expect(page.locator('p')).toHaveText('focused/1/0');
        await page.getByRole('tab').first().click();
      }
    }
    await expect(field).toHaveValue('abc');
    expect(completed.size).toBe(2);
    expect(errors).toEqual([]);
    console.log(
      'Chromium navigation, keyboard, scroll, schema and parse issues 2/2',
    );
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
