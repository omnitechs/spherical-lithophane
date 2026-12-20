import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
test('generate and validate binary STL records', t => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'print-'));
  t.after(() => fs.rmSync(out, { recursive:true, force:true }));
  const generate = args => execFileSync(process.execPath,['generate.ts',...args.split(' '),'--out',out]);
  generate('--image sample.png --diameter 80');

  for (const name of ["top", "bottom", "ring"]) {
    const mesh=fs.readFileSync(path.join(out,name+'.stl'));
    const count=mesh.readUInt32LE(80);
    assert.ok(count>100);
    assert.equal(mesh.length,84+50*count);
    for(let i=84;i<mesh.length;i+=50)
      for(let j=12;j<48;j+=4)
        if (!Number.isFinite(mesh.readFloatLE(i+j))) assert.fail('invalid vertex');
  }
  assert.throws(()=>generate('--kind unknown --diameter 0'));
});
