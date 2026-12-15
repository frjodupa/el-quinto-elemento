import assert from 'node:assert/strict';
import {convertAuthorizedSheet as convert} from '../src/song-chord-converter-qa.mjs';
const cases = [
  ["americano", "C     G\nTexto prueba", x=>x.chordData.words["0:0"]==="DO"&&x.chordData.words["0:1"]==="SOL"],
  ["latino", "DO    SOL\nTexto prueba", x=>x.anchors.length===2&&x.text==="Texto prueba"],
  ["inversión", "Am    G/B\nTexto prueba", x=>x.anchors[1].chord==="SOL/SI"],
  ["intro", "[Intro]\nC G C G\n\n[Verso]\nTexto prueba", x=>x.chordData.intro==="DO · SOL · DO · SOL"],
  ["colisión", "C G\nTexto", x=>x.anchors.length===2&&x.requiresReview],
  ["ChordPro", "[C]Texto [G]prueba", x=>x.text==="Texto prueba"&&x.anchors.length===2],
  ["bemol", "[SIb]Texto [F#m]prueba", x=>x.anchors[0].chord==="SIb"&&x.anchors[1].chord==="FA#m"],
  ["vacío", "", x=>x.text===""&&x.anchors.length===0],
  ["CRLF", "C\r\nTexto prueba\r\n", x=>x.text==="Texto prueba"&&x.anchors.length===1],
  ["acordes huérfanos", "C G", x=>x.requiresReview&&x.warnings[0].chords.length===2],
  ["instrumental", "Texto prueba\n[Instrumental]\nC G\n\n[Verso]\nOtra frase", x=>x.chordData.instrumentals["1"]==="DO · SOL"],
  ["acorde dentro de palabra", "Tex[G]to prueba", x=>x.anchors[0].word===0],
  ["metadatos", "{title: Prueba}\n[C]Texto prueba", x=>x.requiresReview&&x.text==="Texto prueba"]
];
for(const [name,input,check] of cases){assert.ok(check(convert(input)),name);console.log('PASS',name);}
