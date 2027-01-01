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
 import {SchemaFormDirective,provideSchemaEngineAngularNative} from '@rabassoft/schema-engine-angular';
 import {compileFormDefinition} from '@rabassoft/schema-engine';
 const schema={type:'object',properties:{n:{type:'number'}}};
 const {definition}=compileFormDefinition({schema});
 class App{
  config=signal({formId:'browser',schema,definition,value:{},baselineValue:{},locale:'es-ES',validator:{validate:()=>({valid:true,issues:[]})}});
  edit(op){this.config.update(c=>({...c,value:op.type==='set-value'?{n:op.value}:{}}))}
 }
 Component({selector:'app-root',imports:[SchemaFormDirective],template:'<form #editor="schemaForm" [schemaForm]="config()" (schemaOperation)="edit($event)"></form><p>{{editor.snapshot()?.valid}}/{{config().value.n}}/{{editor.parseErrors().length}}</p>'})(App);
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
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    await page.setContent('<app-root></app-root>');
    await page.addScriptTag({ content: js });
    const field = page.locator('input').first();
    await field.waitFor();
    const completed = new Set();
    for (const [text, stored] of [
      ['12.5', '12'],
      ['1.2', '1'],
      ['1,234.5', '1.234'],
      ['abc', ''],
      ['-', ''],
      ['12,', '12'],
      ['12,5', '12.5'],
    ]) {
      await field.fill('');
      await expect(page.locator('p')).toHaveText('true//0');
      await field.pressSequentially(text, { delay: 30 });
      await field.press('Tab');
      await expect(field).not.toBeFocused();
      await expect(page.locator('p')).toHaveText(
        text === '12,5' ? 'true/12.5/0' : 'false/' + stored + '/1',
      );
      expect(await field.inputValue()).toBe(text);
      completed.add(text);
    }
    expect(completed.size).toBe(7);
    expect(errors).toEqual([]);
    console.log('Chromium keyboard and blur 7/7');
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
