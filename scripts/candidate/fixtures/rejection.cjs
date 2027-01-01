const { chromium } = require('@playwright/test');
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
 import {SchemaFormDirective,SchemaControlOutlet,provideSchemaControls,provideSchemaEngineAngularNative} from '@rabassoft/schema-engine-angular';
 import {SchemaItemDirective} from '@rabassoft/schema-engine-angular/item';
 import {applyFormOperation,compileFormDefinition} from '@rabassoft/schema-engine';
 class Num{
 value=model(null);
 raw=transformedValue(this.value,{parse:t=>!t?{value:null}:/^[0-9]+(,[0-9]+)?$/.test(t)?{value:Number(t.replace(',','.'))}:{error:{kind:'parse',message:'Not numeric'}},format:v=>v==null?'':String(v).replace('.',',')});
 }
 Input({isSignal:true,alias:'value'})(Num.prototype,'value');Output('valueChange')(Num.prototype,'value');
 Component({selector:'custom-num',template:'<input [value]="raw()" (input)="raw.set($any($event.target).value)"/>'})(Num);
 class Frame{}
 Component({imports:[SchemaControlOutlet],template:'<ng-container schemaControl />'})(Frame);
const {custom,mode}=window.run;
const schema = {type:'object',properties:{n:{type:'number'}}};
const {definition}=compileFormDefinition({schema});
const initial={n:5};
window.ops=[]; window.feedback=[];
class App{
 config=signal({formId:'browser',schema,definition,value:initial,baselineValue:initial,locale:'es-ES',validator:{validate:()=>({valid:true,issues:[]})}});
 report(ds){window.feedback.push(...ds.map(d=>[d.code,d.severity,d.dataPath,d.parameters?.action]))}
 edit(op,e) {
   window.ops.push(op.value);
   window.state=()=>[e.snapshot().valid,e.pendingEdits(),this.config().value.n];
   if(window.ops.length===1 && mode!=='delay') {
     if(mode==='reject' && !e.rejectOperation(op)) throw Error('Refusal failed');
     return;
   }
   const apply=()=>{
     const c=this.config(), a=applyFormOperation(definition,c.value,op);
     if(!a.success)throw Error('Stale operation');
     this.config.set({...c,value:a.value});
     if(mode!=='delay'&&!e.confirmOperation(op,a.value).success) throw Error('Failed to confirm');
   };
   if(mode==='delay') window.next=apply;
   else apply();
 }
}
Component({selector:'app-root',imports:[SchemaFormDirective],template:'<form #editor="schemaForm" [schemaForm]="config()" (schemaOperation)="edit($event,editor)" (schemaDiagnostics)="report($event)"></form>'})(App);
window.started=bootstrapApplication(App,{providers:[custom?provideSchemaControls({frame:Frame,controls:{number:{use:Num}}}):provideSchemaEngineAngularNative()]});
`,
          resolveDir: process.cwd(),
        },
        bundle: true,
        format: 'iife',
        write: false,
      })
    ).outputFiles[0].text;
    const assert = require('node:assert/strict');
    const completed = new Set();
    for (const custom of [false, true])
      for (const mode of ['ignore', 'reject', 'delay'])
        for (const refocus of mode === 'delay' ? [false] : [false, true]) {
          const page = await browser.newPage(),
            errors = [];
          page.on('pageerror', (e) => errors.push(String(e)));
          page.on('console', (m) => {
            if (m.type() === 'error') errors.push(m.text());
          });
          await page.setContent('<app-root/>');
          await page.evaluate((o) => (window.run = o), { custom, mode });
          await page.addScriptTag({ content: js });
          const field = page.locator('input');
          const settle = () =>
            page.evaluate(async () => (await window.started).whenStable());
          await settle();
          await field.focus();
          await field.press('Shift+Home');
          await field.press('1');
          if (refocus) {
            await field.press('Tab');
            await settle();
            await field.focus();
            await field.press('Shift+Home');
            await field.press('8');
          } else
            await field.pressSequentially(mode === 'delay' ? '2,5' : '23', {
              delay: 30,
            });
          await field.press('Tab');
          await settle();
          const read = () => page.evaluate(() => window.state());
          if (mode === 'ignore' || mode === 'delay') {
            assert.deepEqual(await read(), [true, [['n']], 5]);
            assert.deepEqual(await page.evaluate(() => window.ops), [1]);
            assert.deepEqual(await page.evaluate(() => window.feedback), [
              ['PENDING_CONFIRMATION', 'warning', ['n'], 'blur'],
            ]);
            if (mode === 'delay') {
              await page.evaluate(() => window.next());
              await page.waitForFunction(() => window.ops.length === 2);
              assert.deepEqual(await read(), [true, [['n']], 1]);
              await page.evaluate(() => window.next());
              await page.waitForFunction(() => window.state()[1].length === 0);
              assert.deepEqual(await read(), [true, [], 12.5]);
            }
          } else {
            assert.deepEqual(await read(), [true, [], refocus ? 8 : 123]);
            assert.deepEqual(await page.evaluate(() => window.feedback), []);
            assert.deepEqual(
              await page.evaluate(() => window.ops),
              refocus ? [1, 8] : [1, 12, 123],
            );
            assert.equal(await field.inputValue(), refocus ? '8' : '123');
          }
          assert.deepEqual(errors, []);
          await page.close();
          completed.add(JSON.stringify([custom, mode, refocus]));
        }
    assert.equal(completed.size, 10);
    console.log(completed.size + '/10 rejection and close checks');
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
