const readline = require('readline');

// Questions about Marine Corps Battles
const questions = [
  {
    q: 'Which battle is considered the first major offensive by the U.S. Marines in World War II that raised their reputation? (A) Guadalcanal (B) Iwo Jima (C) Okinawa (D) Midway',
    answer: 'a',
  },
  {
    q: 'At which island did Marines famously raise the flag on Mount Suribachi? (A) Peleliu (B) Tarawa (C) Iwo Jima (D) Guadalcanal',
    answer: 'c',
  },
  {
    q: 'Which battle is known for the prolonged jungle fighting in 1943 and heavy casualties, famous in Pacific campaign? (A) Guadalcanal (B) Chosin Reservoir (C) Belleau Wood (D) Fallujah',
    answer: 'a',
  },
  {
    q: 'Which Korean War battle involved Marines making a fighting withdrawal through freezing conditions in 1950? (A) Inchon (B) Chosin Reservoir (C) Pusan Perimeter (D) Heartbreak Ridge',
    answer: 'b',
  },
  {
    q: 'Which WWI battle established the modern reputation of the U.S. Marines for tenacity (1918)? (A) Belleau Wood (B) Somme (C) Verdun (D) Ypres',
    answer: 'a',
  },
];

function askUser(prompt, timeLimitMs = 30000) {
    const rl = readline.createInterface({ 
        input:process.stdin, 
        output:process.stdout})
        
        return new Promise((resolve) => {
            let finished = false;

        const timer = setTimeout(() => {
            if (!finished) {
                finished = true;
                rl.write('\nTime is up!');
                rl.close();
                resolve({timedOut: true, answer: null});
            }
        }, timeLimitMs);

        rl.question(prompt, (answer) => {
            if (!finished) {
                finished = true;
                clearTimeout(timer);
                rl.close();
                resolve({timedOut: false, answer:  String(answer).trim().toLowerCase()});
            }
        });
        });
}

// Show simple banner / instructions
function showIntro(totalTimeSeconds, perQuestionSeconds) {
  console.log('=== Marine Corps Battles Trivia ===');
  console.log(`You have ${totalTimeSeconds} seconds total for the quiz.`);
  console.log(`You will have up to ${perQuestionSeconds} seconds to answer each question.`);
  console.log('Type the letter of your choice (A, B, C, or D) and press Enter.\n');
}

// Main game runner
async function runQuiz() {
  const totalTimeSeconds = 120; // total game cap
  const perQuestionSeconds = 30; // per-question cap
  const totalTimeMs = totalTimeSeconds * 1000;
  const results = []; // store {questionIndex, given, correct, timedOut}

  showIntro(totalTimeSeconds, perQuestionSeconds);

// Overall timer promise
  let timeUp = false;
  const overallTimer = setTimeout(() => {
    timeUp = true;
  }, totalTimeMs);

  const startTime = Date.now();

  for (let i = 0; i < questions.length; i++) {
    if (timeUp) {
      console.log('\nOverall time has expired. Ending quiz.\n');
      break;
    }

    const qObj = questions[i];
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    console.log(`Question ${i + 1} (elapsed ${elapsed}s):`);
    const { timedOut, answer } = await askUser(`${qObj.q}\nYour answer: `, perQuestionSeconds * 1000);

 // If overall time expired during waiting, honor it
     if (timeUp) {
      console.log('\nOverall time expired during your answer. Ending quiz.\n');
      results.push({ questionIndex: i, given: answer, correct: false, timedOut: true });
      break;
    }

    if (timedOut) {
      results.push({ questionIndex: i, given: null, correct: false, timedOut: true });
      console.log('Result: Time expired for this question. (Incorrect)\n');
      continue;
    }

    const isCorrect = answer === qObj.answer;
    results.push({ questionIndex: i, given: answer, correct: isCorrect, timedOut: false });

    console.log(isCorrect ? 'Correct!\n' : `Incorrect. The correct answer was: ${qObj.answer.toUpperCase()}\n`);
  }

  clearTimeout(overallTimer);


// Scoring using array methods (map & reduce)
  const scoreEntries = results.map((r) => (r.correct ? 1 : 0));
  const totalCorrect = scoreEntries.reduce((acc, v) => acc + v, 0);
  const answeredCount = results.length;
  const percent = answeredCount === 0 ? 0 : Math.round((totalCorrect / questions.length) * 100);
    
// Summary
  console.log('=== Quiz Complete ===');
  console.log(`Questions seen: ${answeredCount} / ${questions.length}`);
  console.log(`Correct answers: ${totalCorrect}`);
  console.log(`Final score: ${percent}%`);
  console.log('\nDetailed results:');
  results.forEach((r) => {
    const q = questions[r.questionIndex];
    const status = r.timedOut ? 'Timed Out' : r.correct ? 'Correct' : 'Incorrect';
    console.log(
      `Q${r.questionIndex + 1}: ${status} — Your answer: ${r.given === null ? '—' : r.given.toUpperCase()} | Correct: ${q.answer.toUpperCase()}`
    );
  });


  console.log('\nThanks for playing!');
}


// Start program
runQuiz().catch((err) => {
  console.error('Unexpected error:', err);
});





