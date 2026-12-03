import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
export const digest = s => createHash('sha256').update(s).digest('hex');
export function hashPassword(p){const salt=randomBytes(16).toString('hex');return salt+':'+scryptSync(p,salt,64).toString('hex')}
export function verifyPassword(p,h){try{const [salt,key]=h.split(':');return timingSafeEqual(Buffer.from(key,'hex'),scryptSync(p,salt,64))}catch{return false}}
export function clean(v,max=180){return typeof v==='string'?v.trim().slice(0,max):''}
