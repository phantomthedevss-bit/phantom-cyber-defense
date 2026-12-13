import { isIP } from "node:net";
export function validDomain(value: string): boolean {
  if(value.length>253||value.length<3||value.includes("..")) return false;
  const s=value.endsWith(".")?value.slice(0,-1):value;
  return s.split(".").every(label=>label.length>0&&label.length<=63&&/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(label))&&s.includes(".");
}
export function isPublicIPv4(value:string):boolean {
  if(isIP(value)!==4)return false;
  const p=value.split(".").map(Number);const [a,b]=p;
  if(a===0||a===10||a===127||a>=224||a===169&&b===254||a===172&&b>=16&&b<=31||a===192&&b===168||a===100&&b>=64&&b<=127||a===192&&b===0||a===198&&(b===18||b===19)||a===192&&b===2||a===198&&b===51||a===203&&b===0)return false;
  return true;
}
