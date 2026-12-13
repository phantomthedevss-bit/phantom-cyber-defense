import { describe,it,expect } from "vitest";
import { isPublicIPv4,validDomain } from "../lib/validation";
import { md5 } from "../lib/md5";
describe("domain validation",()=>{it("accepts a normal public domain",()=>expect(validDomain("example.com")).toBe(true));it("rejects URLs and malformed labels",()=>{expect(validDomain("https://example.com")).toBe(false);expect(validDomain("-bad.example")).toBe(false);expect(validDomain("a..com")).toBe(false)})});
describe("public IPv4 validation",()=>{it("accepts a public address",()=>expect(isPublicIPv4("8.8.8.8")).toBe(true));it("rejects private and loopback addresses",()=>{expect(isPublicIPv4("192.168.1.2")).toBe(false);expect(isPublicIPv4("127.0.0.1")).toBe(false);expect(isPublicIPv4("10.0.0.1")).toBe(false)});it("rejects invalid input",()=>expect(isPublicIPv4("999.1.1.1")).toBe(false))});
describe("MD5 legacy fingerprint",()=>{it("matches the known empty-string digest",()=>expect(md5("")).toBe("d41d8cd98f00b204e9800998ecf8427e"));it("matches a known text digest",()=>expect(md5("abc")).toBe("900150983cd24fb0d6963f7d28e17f72"))});
