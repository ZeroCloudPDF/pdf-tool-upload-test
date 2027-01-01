# Does this PDF tool upload your file?

Many online PDF tools say your file is safe, but how do you know whether it left your device? The good part is you don't have to trust anybody, including us. Your browser can show you what a page sends out, and the check takes about two minutes.

This repo has the method, a small script that counts the bytes for you, and the results we got.

## Results, 1 January 2027: ten PDF compressors

We compressed the same dummy PDF of 2,857,833 bytes on ten tools and recorded what the browser sent out. The full write-up is on our blog: [We Tested 10 PDF Compressors. 8 Uploaded the File.](https://zerocloudpdf.com/blog-does-your-pdf-tool-upload-your-file)

| Tool | File sent to a server? | Largest request | Server which received the file | Recording |
|---|---|---|---|---|
| ZeroCloudPDF | No | 843 bytes, analytics | None | [HAR](evidence/2027-01-01/zerocloudpdf.har) |
| BentoPDF | No | 0 bytes | None | [HAR](evidence/2027-01-01/bentopdf.har) |
| iLovePDF | Yes, in 2 parts | 2,098,392 bytes | api1.ilovepdf.com | [HAR](evidence/2027-01-01/ilovepdf.har) |
| Smallpdf | Yes | 2,857,833 bytes | r2.cloudflarestorage.com | [HAR](evidence/2027-01-01/smallpdf.har) |
| Sejda | Yes | 2,858,394 bytes | www.sejda.com | [HAR](evidence/2027-01-01/sejda.har) |
| PDF Candy | Yes, in 3 parts | 1,000,000 bytes | s34.api.pdfcandy.com | [HAR](evidence/2027-01-01/pdfcandy.har) |
| PDF2Go | Yes, in 2 parts | 1,858,040 bytes | www13.pdf2go.com | [HAR](evidence/2027-01-01/pdf2go.har) |
| HiPDF | Yes | 2,857,833 bytes | eus-storage.pdfelement.io | [HAR](evidence/2027-01-01/hipdf.har) |
| LightPDF | Yes, in 3 parts | 1,048,576 bytes | lightpdfhk.oss-cn-hongkong.aliyuncs.com | [HAR](evidence/2027-01-01/lightpdf.har) |
| Soda PDF | Yes | 2,858,134 bytes | api-gw.sodapdf.com | [HAR](evidence/2027-01-01/sodapdf.har) |

**Not tested:** Adobe Acrobat online did not open in our test browser. PDF24 and FreeConvert ask you to accept their terms before using the tool, so we left them out.

**We make ZeroCloudPDF, so please check us first.** Uploading is not wrong, and many tools need your file on their server to work. BentoPDF sent nothing at all in this test, while we send small analytics requests.

**About the recordings:** cookies, IDs and headers are removed. For tools which uploaded the file, we kept only requests of 5,000 bytes or more. Service workers were blocked so that they could not hide a request.

**Every byte counted:** a recording can miss things, so we ran ZeroCloudPDF once more with a counter outside the browser. With a file of 1,440,689 bytes, only 9,983 bytes left after the file was added, including encryption and headers. On a page which does upload the file, the same counter showed all 1,440,689. See the [byte count](evidence/2027-01-01/zerocloudpdf-bytes.json).

## Results, 31 December 2026

We used the same dummy PDF of 151,751 bytes on every tool, on its Compress PDF page.

| Tool | Largest thing sent out | Was the file sent? | Evidence |
|---|---|---|---|
| ZeroCloudPDF | 100 bytes, analytics | No | [JSON](evidence/2026-12-31/zerocloudpdf.json) |
| ihatepdf.cv | 3,643 bytes, analytics | No | [JSON](evidence/2026-12-31/ihatepdf.json) |
| iLovePDF | 151,963 bytes, to its upload server | Yes, when the file was added | [JSON](evidence/2026-12-31/ilovepdf.json) |
| Smallpdf | 151,751 bytes, to its file storage | Yes, when the file was added | [JSON](evidence/2026-12-31/smallpdf.json) |

**We make ZeroCloudPDF, so please do not take our word for it.** Run the test yourself, on our tool first.

An upload does not mean a tool is unsafe or doing something wrong. Many tools work on their own servers and need your file there. This test only shows whether the file leaves your device.

## Test any tool yourself

1. Open the tool's page on a computer, in Chrome, Edge or Firefox.
2. Press F12 and open the **Network** tab. Tick **Preserve log**, which Firefox calls Persist Logs.
3. Clear the list, then add a PDF which has nothing private in it. A file of 1 MB or more is easier to spot.
4. Run the tool and wait for the result.
5. Look for requests with the method **POST** or **PUT**. Click each one and check how big the request was.
6. If one of them is about the same size as your PDF, your file was uploaded. If all of them are tiny, it was not sent in those requests.

### Let the script count for you

1. Open the tool's page, press F12 and open the **Console** tab.
2. Paste everything from [recorder.js](recorder.js) and press Enter. Read it first, since you should never paste code you have not looked at.
3. Run `__makeFile()` to download our dummy PDF and add that file to the tool.
4. Run the tool, then run `__report()` and compare the numbers with 151,751.

The script keeps its list in your tab only and sends nothing.

## Honest limits of this test

- **It is one test, on one day, in one browser.** A tool can change tomorrow, and it can behave differently for bigger files, other features or signed in users.
- **It covers Compress PDF only.** Other tools on the same site can work differently.
- **The script cannot see everything.** It misses requests made inside a web worker, a service worker or an iframe. That is why the Network tab check matters too.
- **It counts the request body, not the web address.** Analytics tools often put small details in the address itself.
- **"Not sent" does not mean nothing was sent.** ZeroCloudPDF and ihatepdf.cv both send small analytics requests about the visit.
- **It says nothing about what happens after an upload,** like how long a file is kept. For that, read the tool's privacy policy.

## Add a result

Tested another tool? Copy [RESULT-TEMPLATE.md](RESULT-TEMPLATE.md), fill it and open an issue or a pull request. A result which proves us wrong is just as welcome.

Evidence is kept by date, one file per tool:

```
evidence/
  2026-12-31/
    zerocloudpdf.json
    ihatepdf.json
    ilovepdf.json
    smallpdf.json
  2027-01-01/
    one HAR file per tool
    zerocloudpdf-bytes.json
```

## Who makes this

Najmi Automations, Mumbai, the maker of [ZeroCloudPDF](https://zerocloudpdf.com). The page we tested is [Compress PDF](https://zerocloudpdf.com/compress-pdf). It turns pages into pictures, so text in the compressed file can no longer be selected.

Questions, or a correction about your own tool: hello@zerocloudpdf.com

## Licence

MIT
