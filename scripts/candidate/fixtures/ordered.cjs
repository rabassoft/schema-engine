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
 const {item,custom,delay}=window.run;
window.log=[];const log=(...args)=>window.log.push([Math.round(performance.now()),...args]);document.addEventListener('input',e=>log("input",e.target.value),true);document.addEventListener('blur',e=>log("blur",e.target.value),true);
 const field={type:'number'};
 const schema={type:'object',properties:item?{rows:{type:'array',items:{type:'object',required:['id'],properties:{id:{type:'string'},n:field}}}}:{n:field}};
 const {definition}=compileFormDefinition({schema,...(item?{collectionPolicies:[{path:['rows'],itemIdentityProperty:'id'}],uiSchema:{fields:{rows:{item:{presentation:['n'],unlisted:'omit'}}}}}:{})});
 const value=item?{rows:[{id:'a',n:5}]}:{n:5}; let turn=0;
 class App{
  config=signal({formId:'browser',schema,definition,value,baselineValue:value,locale:'es-ES',validator:{validate:()=>({valid:true,issues:[]})},collection:['rows'],itemId:'a'});
  read(){const v=this.config().value;const row=item?v.rows[0]:v;return Object.hasOwn(row,'n')?String(row.n):'missing';}
  edit(op){
    (window.ops??=[]).push(item?(op.n??null):(op.value??null));log('propose',op.type,op.value,op.expected);const confirm=()=>{log('owner',op.type,op.value);this.config.update(c=>{const a=item?{success:true,value:{rows:[op]}}:applyFormOperation(definition,c.value,op);if(!a.success)throw Error(JSON.stringify(a.diagnostics));return {...c,value:a.value};});};
    const d=window.run.plan?window.run.plan[turn++]??20:delay; if(d===-1)return; if(d)setTimeout(confirm,d);else confirm();
  }
 }
 Component({selector:'app-root',imports:[SchemaFormDirective,SchemaItemDirective],template:'<form #editor="'+(item?'schemaItem':'schemaForm')+'" '+(item?'[schemaItem]="config()" (itemChange)="edit($event)"':'[schemaForm]="config()" (schemaOperation)="edit($event)"')+'></form><p>{{editor.snapshot()?.valid}}/{{read()}}/{{editor.parseErrors?.()?.length}}</p>'})(App);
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
          const cases = [0, 100, 150, 250, 400].flatMap((delay) => [
            ['A', delay, null, ['+7', 'Backspace']],
            ['B', delay, null, ['+7', 'Backspace', 'Backspace']],
          ]);
          for (const [name, delay, plan, steps] of cases) {
            const page = await browser.newPage();
            page.setDefaultTimeout(8000);
            page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
            page.on(
              'console',
              (m) =>
                m.type() === 'error' && errors.push(m.text().slice(0, 300)),
            );
            await page.setContent('<app-root></app-root>');
            await page.evaluate((o) => (window.run = o), {
              item,
              custom,
              delay,
              plan,
            });
            await page.addScriptTag({ content: js });
            const input = page.locator('input');
            await input.waitFor();
            await input.focus();
            await input.press('End');
            for (const k of steps) {
              if (k === '*') await input.press('Shift+Home');
              else if (k[0] === '+') await input.press(k[1]);
              else if (k === 'Backspace') await input.press(k);
              else await input.pressSequentially(k, { delay: 120 });
              await page.waitForTimeout(k === '*' ? 0 : 110);
            }
            await input.press('Tab');
            await page.waitForTimeout(delay * 3 + 100);
            const text = await input.inputValue(),
              result = await page.locator('p').textContent();
            const edits = await page.evaluate(() => window.ops);
            if (
              edits?.[0] !== 57 ||
              edits.at(-1) !== (name === 'A' ? 5 : null) ||
              text !== (name === 'A' ? '5' : '') ||
              result !== 'true/' + (name === 'A' ? '5' : 'missing') + '/0'
            )
              errors.push({
                name,
                item,
                custom,
                delay,
                text,
                result,
                log: await page.evaluate(() => window.log),
              });
            completed.add(JSON.stringify([item, custom, delay, name]));
            await page.close();
          }
        }),
      ),
    );
    if (errors.length) throw Error(JSON.stringify(errors));
    require('node:assert/strict').equal(completed.size, 40);
    console.log('40/40 ordered numeric input checks');
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
