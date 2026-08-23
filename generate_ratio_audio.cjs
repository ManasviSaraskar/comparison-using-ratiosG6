// ============================================================
// generate_ratio_audio.cjs
// Generates all audio for the Comparison Using Ratios module using
// ElevenLabs Alice voice (Xb7hH8MSUJpSbSDYk0k2)
// ============================================================

const https = require('https');
const fs = require('fs');
const path = require('path');

// Load environment variables from .env file
require('dotenv').config();

const API_KEY = process.env.ELEVENLABS_API_KEY;
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || 'Xb7hH8MSUJpSbSDYk0k2';

const OUTPUT_DIR = path.join(__dirname, 'public', 'audio');

const AUDIO_SCRIPTS = {
  // ── WELCOME ─────────────────────────────────────────────
  welcome: `Comparison Using Ratios. Lesson: Learn to read, write, simplify, scale, and compare ratios. Let's discover how we compare quantities! Jump into the Ratio Sandbox and master every ratio problem!`,

  // ── WONDER ──────────────────────────────────────────────
  wonder_fixed: `If you have eight red candies and four blue candies, the ratio is eight to four. That means there are two red candies for every one blue candy! Ratios show us how quantities compare.`,

  // ── STORY ───────────────────────────────────────────────
  story1: `The Candy Bag. A candy bag has six red candies and three blue candies. The ratio of red to blue is six to three, which simplifies to two to one!`,
  story2: `Baking Cupcakes. A recipe needs two cups of flour for every one cup of sugar. To make a larger batch, we scale it by multiplying both by three to get six to three!`,
  story3: `Classroom Ratios. In a science club, there are eight girls and twelve boys. The ratio of girls to boys is eight to twelve, which simplifies to two to three. Remember, order matters!`,

  // ── SIMULATE ────────────────────────────────────────────
  simulate: `Ratio Sandbox. Let's play with the Ratio Scaling Machine, Recipe Kitchen, and Sync Portal!`,

  // ── PRACTICE INTRO ──────────────────────────────────────
  practice_intro: `Quiz Time! Let's answer twenty questions about comparison using ratios.`,

  // ── REFLECT ─────────────────────────────────────────────
  reflect: `Great Job! What did you learn about Comparison Using Ratios today? Write it in your journal!`,

  // ── FEEDBACK ────────────────────────────────────────────
  correct: `That's correct! Great job!`,
  wrong: `Not quite! Give it another try.`,

  // ── QUIZ QUESTIONS ──────────────────────────────────────
  q1: `A basket has two red apples and three green apples. What is the ratio of red to green apples?`,
  q2: `In a class, there are twelve boys and eight girls. What is the ratio of boys to girls in simplest form?`,
  q3: `Simplify the ratio fifteen to twenty.`,
  q4: `Which ratio is equivalent to two to three?`,
  q5: `Complete the equivalent ratio: three to five equals six to what number?`,
  q6: `If a bag has five blue pens and ten red pens, what is the ratio of blue pens to red pens in simplest form?`,
  q7: `The ratio of cats to dogs is four to five. If there are twenty dogs, how many cats are there?`,
  q8: `Are three to four and six to eight equivalent ratios?`,
  q9: `Riya has two red pens and three blue pens. Aman has four red pens and five blue pens. Who has a greater proportion of red pens?`,
  q10: `Write the ratio three to seven using ratio notation.`,
  q11: `In a fruit salad, the ratio of bananas to strawberries is one to two. If you use six bananas, how many strawberries do you need?`,
  q12: `Simplify the ratio eighteen to twenty-four.`,
  q13: `A recipe needs three cups of flour for every two cups of milk. What is the ratio of milk to flour?`,
  q14: `Complete the equivalent ratio: four to nine equals twelve to what number?`,
  q15: `What is the simplest form of ten to thirty?`,
  q16: `A box has six yellow toys and nine green toys. What is the ratio of green toys to yellow toys in simplest form?`,
  q17: `If the ratio of boys to girls is one to one, what does that mean?`,
  q18: `Compare ratios one to two and two to five. Which ratio represents a larger proportion?`,
  q19: `A toy car factory produces five red cars for every six blue cars. What is the ratio of blue cars to red cars?`,
  q20: `Complete the equivalent ratio: five to six equals what number to twenty-four?`,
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
  if (fs.existsSync(OUTPUT_DIR)) {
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
}

async function main() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  await deleteOldAudio();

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
