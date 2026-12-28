// The computed loops of one engine as raw floats, for motor.py to mix under a recording: node synth.ts <make> <rate> <folder> <seconds> <rpm>...
import { writeFileSync } from 'node:fs';
import { MAKES, revolve, type Make } from '../../src/br/client/motor.ts';
const [make, rate, dir, sec, ...rpm] = process.argv.slice(2);
if (rpm.length) MAKES[make as Make].rpm = rpm.map(Number);
MAKES[make as Make].rpm.forEach((_, k) => writeFileSync(`${dir}/${make}-${k}.f32`, new Uint8Array(revolve(make as Make, k, Number(rate), Number(sec)).buffer)));
