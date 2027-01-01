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
 import { Component,signal,model,Input,Output } from '@angular/core';
 import {transformedValue} from '@angular/forms/signals';
 import {bootstrapApplication} from '@angular/platform-browser';
 import {SchemaFormDirective,SchemaItemDirective,SchemaControlOutlet,provideSchemaControls,provideSchemaEngineAngularNative} from '@rabassoft/schema-engine-angular';
 import {compileFormDefinition} from '@rabassoft/schema-engine';
 class Num{
 value=model(null);
 raw=transformedValue(this.value,{parse:t=>!t?{value:null}:/^[0-9]+(,[0-9]+)?$/.test(t)?{value:Number(t.replace(',','.'))}:{error:{kind:'parse',message:'Not numeric'}},format:v=>v==null?'':String(v).replace('.',',')});
 }
 Input({isSignal:true,alias:'value'})(Num.prototype,'value');Output('valueChange')(Num.prototype,'value');
 Component({selector:'custom-num',template:'<input [value]="raw()" (input)="raw.set($any($event.target).value)"/>'})(Num);
 class Frame{}
 Component({imports:[SchemaControlOutlet],template:'<ng-container schemaControl />'})(Frame);
 const {item,custom,delay}=window.run;
 const field={type:'number'};
 const schema={type:'object',properties:item?{rows:{type:'array',items:{type:'object',required:['id'],properties:{id:{type:'string'},n:field}}}}:{n:field}};
 const {definition}=compileFormDefinition({schema,...(item?{collectionPolicies:[{path:['rows'],itemIdentityProperty:'id'}],uiSchema:{fields:{rows:{item:{presentation:['n'],unlisted:'omit'}}}}}:{})});
 const value=item?{rows:[{id:'a'}]}:{};
 class App{
  config=signal({formId:'browser',schema,definition,value,baselineValue:value,locale:'es-ES',validator:{validate:()=>({valid:true,issues:[]})},collection:['rows'],itemId:'a'});
  read(){const v=this.config().value;return (item?v.rows[0]:v).n;}
  edit(op){
    const confirm=()=>this.config.update(c=>({...c,value:item?{rows:[op]}:{n:op.value}}));
    if(delay)setTimeout(confirm,delay);else confirm();
  }
 }
 Component({selector:'app-root',imports:[SchemaFormDirective,SchemaItemDirective],template:'<form #editor="'+(item?'schemaItem':'schemaForm')+'" '+(item?'[schemaItem]="config()" (itemChange)="edit($event)"':'[schemaForm]="config()" (schemaOperation)="edit($event)"')+'></form><p>{{editor.snapshot()?.valid}}/{{read()}}/{{editor.parseErrors().length}}</p>'})(App);
 bootstrapApplication(App,{providers:[custom?provideSchemaControls({frame:Frame,controls:{number:{use:Num}}}):provideSchemaEngineAngularNative()]});
 `,
          resolveDir: process.cwd(),
        },
        bundle: true,
        format: 'iife',
        write: false,
      })
    ).outputFiles[0].text;
    const errors = [];
    const completed = new Set();
    await Promise.all(
      [false, true].flatMap((item) =>
        [false, true].map(async (custom) => {
          for (const delay of [0, 100, 150, 250]) {
            const page = await browser.newPage();
            page.setDefaultTimeout(4500);
            page.on('pageerror', (e) => errors.push(String(e)));
            page.on('console', (m) => {
              if (m.type() === 'error') errors.push(m.text());
            });
            await page.setContent('<app-root></app-root>');
            await page.evaluate((opts) => (window.run = opts), {
              item,
              custom,
              delay,
            });
            await page.addScriptTag({ content: js });
            const input = page.locator('input');
            await input.waitFor();
            await input.pressSequentially('12,5', { delay: 120 });
            await input.press('Tab');
            await page.waitForTimeout(500);
            console.log({
              item,
              custom,
              delay,
              text: await input.inputValue(),
              result: await page.locator('p').textContent(),
            });
            if (
              (await input.inputValue()) !== '12,5' ||
              (await page.locator('p').textContent()) !== 'true/12.5/0'
            )
              errors.push({ item, custom, delay });
            completed.add(JSON.stringify([item, custom, delay]));
            await page.close();
          }
        }),
      ),
    );
    expect(errors).toEqual([]);
    expect(completed.size).toBe(16);
    console.log('Chromium decimal 16/16');
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
