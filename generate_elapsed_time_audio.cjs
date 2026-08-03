// ============================================================
// generate_elapsed_time_audio.cjs
// Generates all audio for the Elapsed Time module using
// ElevenLabs Alice voice (Pqh4eAMdSY36OMmtLIjG)
// ============================================================

const https = require('https');
const fs = require('fs');
const path = require('path');

const API_KEY = 'sk_7ef27dccb32144843f8ee5068dfd4223a85326c56c14b00a';
// Alice voice ID from ElevenLabs
const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';

const OUTPUT_DIR = path.join(__dirname, 'public', 'audio');

const AUDIO_SCRIPTS = {
  // ── WELCOME ─────────────────────────────────────────────
  welcome: `Elapsed Time - The Waiting Game. Lesson: Calculate Start Time, Elapsed Time, and End Time. Let's discover how time passes! Jump into the Time Machine and master every time problem!`,

  // ── WONDER ──────────────────────────────────────────────
  wonder_fixed: `You order a pizza at six PM and it arrives at six thirty PM. You waited thirty minutes! Where did those thirty minutes go? That's called Elapsed Time!`,

  // ── STORY ───────────────────────────────────────────────
  story1: `Pizza Delivery. You order a delicious pizza at six fifteen PM. It finally arrives at six forty-five PM. The elapsed time you spent waiting is thirty minutes!`,
  story2: `Movie Time. The epic sci-fi movie starts at four PM and lasts for two hours. That means the movie ends at six PM. Elapsed time equals two hours!`,
  story3: `The Big Race. The race starts at nine thirty AM and the runner crosses the finish line at ten twenty AM. The elapsed time is fifty minutes!`,

  // ── SIMULATE ────────────────────────────────────────────
  simulate: `Time Sandbox. Let's play with the Time Machine, Busy Restaurant, and Time Portal!`,

  // ── PRACTICE INTRO ──────────────────────────────────────
  practice_intro: `Quiz Time! Let's answer twenty questions about elapsed time.`,

  // ── REFLECT ─────────────────────────────────────────────
  reflect: `Great Job! What did you learn about Elapsed Time today? Write it in your journal!`,

  // ── FEEDBACK ────────────────────────────────────────────
  correct: `That's correct! Great job!`,
  wrong: `Not quite! Give it another try.`,

  // ── QUIZ QUESTIONS ──────────────────────────────────────
  q1: `A movie starts at four PM and lasts two hours. When does it end?`,
  q2: `You order a pizza at six fifteen PM. It arrives at six forty-five PM. What is the elapsed time?`,
  q3: `A race ends at ten twenty AM. It took fifty minutes. When did it start?`,
  q4: `School starts at eight AM. The lesson lasts forty-five minutes. When does it end?`,
  q5: `Start time is two fifteen PM. Elapsed time is forty minutes. What is the end time?`,
  q6: `End time is five twenty PM. Elapsed time is thirty-five minutes. What is the start time?`,
  q7: `Start time is ten ten AM. End time is eleven twenty-five AM. What is the elapsed time?`,
  q8: `Four forty-five PM plus thirty minutes equals what time?`,
  q9: `A bus leaves at seven AM and arrives at eight thirty AM. How long was the trip?`,
  q10: `You slept at nine PM and woke up at seven AM. How long did you sleep?`,
  q11: `Cooking started at three PM and finished at three forty-five PM. What is the elapsed time?`,
  q12: `A birthday party starts at one PM and lasts three hours. When does it end?`,
  q13: `The dentist appointment ended at eleven fifteen AM. It lasted thirty minutes. When did it start?`,
  q14: `Soccer practice runs from four thirty PM to six PM. How long is practice?`,
  q15: `Start time is nine fifty AM. Elapsed time is twenty-five minutes. What is the end time?`,
  q16: `End time is two forty PM. Elapsed time is one hour. What is the start time?`,
  q17: `A train departs at six twenty AM and arrives at nine fifty AM. How long is the journey?`,
  q18: `The library opens at ten AM and closes at six PM. How many hours is it open?`,
  q19: `Start time is twelve PM, noon. End time is twelve forty-five PM. What is the elapsed time?`,
  q20: `A TV show starts at seven thirty PM and lasts one hour and thirty minutes. When does it end?`,
};

function generateAudio(text, outputFile) {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(outputFile)) {
      console.log(`  ⏭  Skipping (exists): ${path.basename(outputFile)}`);
      return resolve();
    }

    const body = JSON.stringify({
      text,
      model_id: 'eleven_turbo_v2_5',
      voice_settings: {
        stability: 0.55,
        similarity_boost: 0.85,
        style: 0.35,
        use_speaker_boost: true,
      },
    });

    const options = {
      hostname: 'api.elevenlabs.io',
      path: `/v1/text-to-speech/${VOICE_ID}`,
      method: 'POST',
      headers: {
        'xi-api-key': API_KEY,
        'Content-Type': 'application/json',
        'Accept': 'audio/mpeg',
        'Content-Length': Buffer.byteLength(body),
      },
    };

    const req = https.request(options, (res) => {
      if (res.statusCode !== 200) {
        let errBody = '';
        res.on('data', (d) => errBody += d);
        res.on('end', () => reject(new Error(`HTTP ${res.statusCode}: ${errBody}`)));
        return;
      }
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        const buffer = Buffer.concat(chunks);
        fs.writeFileSync(outputFile, buffer);
        console.log(`  ✅  Generated: ${path.basename(outputFile)} (${(buffer.length / 1024).toFixed(1)} KB)`);
        resolve();
      });
    });

    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function deleteOldAudio() {
  console.log('\n🗑  Deleting old audio files...');
  const files = fs.readdirSync(OUTPUT_DIR);
  let deleted = 0;
  for (const file of files) {
    if (file.endsWith('.mp3')) {
      fs.unlinkSync(path.join(OUTPUT_DIR, file));
      deleted++;
    }
  }
  console.log(`   Deleted ${deleted} old file(s).`);
}

async function main() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  // await deleteOldAudio();

  const keys = Object.keys(AUDIO_SCRIPTS);
  console.log(`\n🎙  Generating ${keys.length} audio files with Alice voice...\n`);

  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    const text = AUDIO_SCRIPTS[key];
    const outputFile = path.join(OUTPUT_DIR, `${key}.mp3`);
    console.log(`[${i + 1}/${keys.length}] ${key}`);
    try {
      await generateAudio(text, outputFile);
      // Small delay to avoid rate limiting
      await new Promise(r => setTimeout(r, 400));
    } catch (err) {
      console.error(`  ❌  Failed ${key}: ${err.message}`);
    }
  }

  console.log('\n🎉  All audio files generated successfully!');
  console.log(`📁  Location: ${OUTPUT_DIR}`);
}

main().catch(console.error);
