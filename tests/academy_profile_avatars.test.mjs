import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

test('Academy portraits keep all twelve existing avatar IDs with distinct local art',()=>{
  const window={};
  const artwork=readFileSync(new URL('../static/academy-profile-avatars.js',import.meta.url),'utf8');
  runInNewContext(artwork,{window});
  const catalog=window.AcademyAvatarArt;
  assert.deepEqual(Object.keys(catalog).sort(),Array.from({length:12},(_,i)=>'av-'+String(i+1).padStart(2,'0')));
  assert.equal(new Set(Object.values(catalog).map(a=>a.name)).size,12);
  assert.equal(new Set(Object.values(catalog).map(a=>a.svg)).size,12);
  for(const {name,svg} of Object.values(catalog)){
    assert.match(name,/[\u0600-\u06ff]/);
    assert.match(svg,/<svg\b[^>]*\bviewBox=/);
    assert.doesNotMatch(svg, /<script|\son[a-z]+\s*=|<image\b|\bhref\s*=\s*["']https?:/i);
  }
});
