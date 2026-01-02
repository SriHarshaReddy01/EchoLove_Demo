# Usage

```ts
import { Blog2VoiceEngine } from "./services/blog2voice";

const exampleUrl =
  "https://medium.com/@jay_voorhees/musks-plan-to-send-5-000-refund-checks-to-taxpayers-will-send-rates-to-the-moon-53510d3927f2";
const file = await Bun.file("./sample.ogg").arrayBuffer();
const exampleAudioBase64 = Buffer.from(file).toString("base64");

const demo = async () => {
  const service = new Blog2VoiceEngine({ verbose: true, language: "en-us" });

  //? Scrape the content
  const scrapedContent = await service.scrape(exampleUrl);

  //? Preprocess the scraped content (Unstructured Format -> LLM-Ready Format)
  const cleanedContent = await service.preprocess(scrapedContent);

  //? Generate a human-like sounding script
  const script = await service.generate(cleanedContent);

  //? Convert the script into spoken audio using text-to-speech synthesis
  const audioFile = await service.synthesize(script, {
    speakerAudio: exampleAudioBase64, //? Voice to Base64 string for Voice Cloning
    audioFormat: "audio/mp3",
  });

  console.log("\n\n====\n\n", script, "\n\n====\n\n", audioFile);
};

demo().catch(console.error);
```
