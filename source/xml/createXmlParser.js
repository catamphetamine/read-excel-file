// Currently there're 2 XML stream parser implementations:
// * `sax` — The "classic" one that has been around for ages.
// * `saxen` — A smaller and lesser-known one.
//
// `sax` has been around for a long time, and is written by a well-known developer
// When compared to `saxen`: reading a `10 MB` `.xlsx` file
// with `sax` is about `520` ms while with `saxen` it's about `500` ms,
// meaning that `saxen` is faster than `sax`. How much faster? I didn't bother checking.
// And it's not as simple as `(520 - 500) / 500` because those `500` ms are not just XML parsing
// but the entire run of the whole `.xlsx` file reading pipeline, with unzipping and other code.
// So in reality, I'd suppose that `saxen` is "much faster" than `sax`.
//
// `sax` "bundled" size is `27.0 kB` (`10.2 kB` gzipped).
// `saxen` "bundled" size is `7.8 kB` (`3.4 kB` gzipped).
//
import createXmlParser from './createXmlParser.saxen.js'
export default createXmlParser
//
// The following re-export syntax doesn't work in `test:browser` npm script for some reason.
// It throws "SyntaxError: Invalid or unexpected token" when reaching this `export { default as default}` line:
//
// export { default as default } from './createXmlParser.saxen.js'