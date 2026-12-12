/* ============================================================================================================
   GALAXI BOSS FIGHT: THE DIALOGUE SCRIPT. Every line anyone says is here. Change the words between the quotes, save, reload.

   CONTENTS (search for the ID, e.g. "T03" or "V10f")
     A  Opening            A01-A03    how the fight starts
     T  Turns              T01-T08    his eight attacks, in order
     M  Mid-attack         M01-M05    shouts, random thoughts, Lorem, the Mario secret
     R  Your pick          R01-R10    how he answers FIGHT / ACT / ITEM / Spare
     C  ACT                C01-C07    big-box text for each act
     I  Items              I01-I02
     B  Menu box lines     B01-B03
     S  Asides             S01-S07    retries, loops, low HP
     L  After an attack    L01-L03    no hits, streak, beaten up
     G  Giving up          G01-G03    after your 4th Compliment
     E  Endings            E01-E05    win, spare, flee, death
     V  Meta events        V01-V10    bad take ... restock
     P  Phone              P01-P13    tic-tac-toe

   HOW TO READ IT
     ["...", "..."]         one exchange: said a line at a time (each waits for Z / a tap)
     one(v1, v2, v3)        variants: he picks one, a different one each time (any([...]) is the same thing)
     1st pick, 2nd pick     in order: by how many times you've done that
     foe => ...             depends on what happened; only change the words inside the quotes
     { text: "...", sound: V.name }  plays that recording. shake: true shakes, go: true starts the attack,
                            bubble: true says it in his bubble during box text
     ^1 to ^9               pause after the next letter (^1 = 1/3 s, ^9 = 3 s). Box lines start with "* " (33 letters a line)

   HOW TO ADD A VARIANT
     Find the one( or list, put a comma after the last variant and add yours on a new line:  "New line."
     A variant that is a whole exchange is a list:  ["First bubble.", "Second bubble."]
     Then give it the next number in the same little comment style as the others (only a note; the game ignores it).
   Numbers, timings, attacks and menus are in boss.js. Keep the quotes, commas and brackets, or the fight won't load.
   ============================================================================================================ */

// Galaxi's recordings (assets/egg/voice/). Add one: put a crunched .mp3 in that folder and add its name here
const V = Object.fromEntries(["adventuretime", "ahaha", "blurple", "eventuality", "fortniteblast", "gobblegobble", "goodgrief",
  "gopikachu", "gottagofast", "hadukenblast", "idhealyoubutidontwantto", "ihavesomanyvoicelines", "itsame", "jebluey",
  "jojonokiminionaboken", "letsspeeditup", "likeandsubscribe", "rayofdeath", "thanksforwatching", "theworld",
  "thidbossthingisfun", "whosthatpokemon", "yourejokingright", "yourekidding"].map(n => [n, `assets/egg/voice/${n}.mp3`]));

// one(a, b, c): say one of these, a different one each time (picked with any(): no repeats). It can stand in for a single line, or
// for a whole exchange ([line, line]); vary() resolves it wherever the engine shows text (boss.vary)
const one = (...options) => ({ oneOf: options });

// Wording approved by Galaxi 2026-12-12 (notes below that say "draft" or "placeholder" are older than that)
window.GALAXI_TALK = {
  // ---- opening: the speech-bubble lines use Galaxi's recordings; the "* ..." flavor/box lines are Claude placeholders to rewrite
  // ==== A. OPENING (right after the pfp breaks; every fight starts at A01) ====
  // A01 box   · narrator, big box: first line of the fight (played on the first fight, or after R on the death screen)
  // A02 say   · Galaxi's bubble right after A01: introduces himself. replay = he has already done this once this visit
  // A03 after · narrator, big box: the first menu, after turn 1's attack. Fishes for a Compliment
  opening: { box: one(
    /* v1 */ "* Galaxi noticed you found his little easter egg.",
    /* v2 */ "* You broke Galaxi's profile picture. He saw.",
    /* v3 */ "* Galaxi wasn't really expecting anyone today."),
    say: replay => [one(
      /* v1 */ "Oh, so you managed to find me, huh?",
      /* v2 */ "Well well, somebody went poking around.",
      /* v3 */ "Wait, you clicked on that?"),
      one(
        /* v1 */ "I'm Galaxi, the REAL Galaxi, and I've gone what you might call TURBO.",
        /* v2 */ "So I'm the real Galaxi, by the way, and I've decided today's a TURBO day.",
        /* v3 */ "It's me. Galaxi. Like the actual one, except I've gone FULL TURBO."),
      replay ? one(
        /* v1 */ "So apparently Pikachu wanted a rematch.",
        /* v2 */ "Pikachu says we're going round two.",
        /* v3 */ "Oh, you're back? Sweet, Pikachu's been waiting around anyway.") : one(
          /* v1 */ "You wanna see what I can do?",
          /* v2 */ "Wanna see something cool?",
          /* v3 */ "Here, hang on, I've gotta show you this.")], // replay: R on the death screen
    after: one(
      /* v1 */ "* Galaxi is waiting for you to say that was cool.",
      /* v2 */ "* Galaxi is just kind of looking at you.",
      /* v3 */ "* Galaxi could really use a compliment right about now.") },

  // ---- the turns, in order (named by their attack). say: his bubble, flavor: the box line on your next menu
  // All dialogue approved by Galaxi (2026-10-09); some lines were first drafted by Claude in his style
  // ==== T. TURNS (he attacks first; turn 2 onwards follows your menu pick; after T08 they start over) ====
  // say = bubble before the attack. flavor = narrator line on the menu after it. before / otherwise = story lines said
  // before say (first fight or R only): before wins, then the react lines (R) for your pick, then otherwise
  turns: {
    // T01 · Pikachu turn, his first attack. say starts the attack. flavor: loop = the turns have started over
    pokeball: { say: [{ text: "Go, Pikachu!", sound: V.gopikachu, go: true }],
      flavor: foe => foe.loop ? ["* Pikachu is looking kind of tired too.", "* Galaxi is just reusing content at this point."] : one(
        /* v1 */ "* You kind of think that was pretty cool.",
        /* v2 */ "* You'd never tell him that was quite cool.",
        /* v3 */ "* Pikachu waves at you, so Galaxi gives him a look.") },
    // T02 · Ray of Death. before: your last pick was Compliment. otherwise: your pick has no react line
    blasters: { before: foe => foe.last === "Compliment" ? one(
      /* v1 */ ["Don't think I'm gonna go easy on you just 'cause you're being nice!"],
      /* v2 */ ["Flattery isn't gonna save you!", "...I mean, it might help a little bit."],
      /* v3 */ ["Oh, so NOW you're being nice to me?", "Yeah, you're still getting blasted!"]) : null, // (he does: the toned-down blasters)
      otherwise: one(
        /* v1 */ ["Huh, you're not gonna say anything?", "That's pretty rude, you know."],
        /* v2 */ ["Not even a little compliment?", "Wow. Okay."],
        /* v3 */ ["You're just gonna stand there after that?", "I worked so hard on that one."]), // a pick with no react lines (e.g. Ask for mods)
      say: [{ text: "Ray of Death.", sound: V.rayofdeath }],
      flavor: ["* Galaxi's eyes are kind of glowing.", "* Galaxi blows on his finger like a smoking gun.", "* Galaxi is trying to hide that he's out of breath."] },
    // T03 · Sonic run
    sonic: { say: [{ text: "Gotta go fast!", sound: V.gottagofast }], flavor: one(
      /* v1 */ "* For some reason, you suddenly feel... faster.",
      /* v2 */ "* You suddenly really want to collect some rings.",
      /* v3 */ "* You can hear a blue hedgehog tapping his foot."),
      otherwise: one(
        /* v1 */ ["You know what this fight needs? Like, really needs?", "Speed."],
        /* v2 */ ["Alright, I'm gonna speed this up a bit."],
        /* v3 */ ["You look like you could do with some cardio."]) },
    // T04 · Comment section attack
    comments: { say: one(
      /* v1 */ ["Let's go read some comments."],
      /* v2 */ ["Alright, comment section time.", "I'd stay out of the replies if I were you."],
      /* v3 */ ["Okay, so I'm just gonna open the comments,", "which I'm sure will go great."]),
      flavor: one(
        /* v1 */ "* The comments were pretty hostile, which is normal.",
        /* v2 */ "* You went and read the comments. Why would you do that?",
        /* v3 */ "* Somebody typed \"ratio\" and it kind of got to you.") },
    // T05 · The fake skipped turn (Lorem): no bubble, so only the menu line after it. Its mid-attack lines are M04
    lorem: {
      flavor: ["* Galaxi just will not stop talking.", "* Galaxi forgot what he was even saying.", "* Your ears are still ringing from all that typing."] },
    // T06 · Kablooey, the big blaster finale
    kablooey: { say: [{ text: "I have so many voice lines.", sound: V.ihavesomanyvoicelines }, { text: "Kablooey!", sound: V.jebluey }],
      flavor: ["* Galaxi is having an absolute blast.", "* Galaxi is so proud of that one.", "* Galaxi peeks over to see if you looked impressed."],
      otherwise: one(
        /* v1 */ ["Right, big one coming.", "I've been saving this one up for a while."],
        /* v2 */ ["Okay, time for the good stuff."],
        /* v3 */ ["So this one goes BOOM, just so you know."]) },
    // T07 · The World (time stop)
    theworld: { say: [{ text: "JoJo no Kimyou na Bouken!", sound: V.jojonokiminionaboken }, { text: "The World!", sound: V.theworld, go: true }],
      flavor: ["* Time is feeling a bit weird.", "* Galaxi is still doing the pose.", "* You're pretty sure you lost a few seconds there."],
      otherwise: one(
        /* v1 */ ["Have you ever watched JoJo?", "Well, you're about to either way."],
        /* v2 */ ["Quick question.", "How are you with time stuff?"],
        /* v3 */ ["Oh, you'll know this one.", "Or you won't, and it'll just hit you."]) },
    // T08 · Mario, the last attack before the turns loop
    mario: { say: [{ text: "It's a me!", sound: V.itsame }],
      flavor: ["* Galaxi is pretending to be an actual boss.", "* Galaxi is humming the overworld theme.", "* Galaxi swears he got all the coins one time."],
      otherwise: one(
        /* v1 */ ["Alright, this is my last attack.", "...Probably."],
        /* v2 */ ["Final attack!", "...Well, for this round."],
        /* v3 */ ["I saved my favourite one till last, so."]) },
  },

  // ---- mid-attack ----
  // ==== M. MID-ATTACK (his bubble, no Z needed; plays on retries too) ====
  // M01 · one shout per attack, a few seconds in (timing is in boss.js). A list here = variants, one is picked
  quips: {
    pokeball: [
      /* v1 */ "Pikachu, focus!",
      /* v2 */ "Pika pika!",
      /* v3 */ "Gotta catch... you, I guess.",
      /* v4 */ "Thunderbolt! Wait no, Thunder!",
      /* v5 */ "Who's that Pokemon? Oh, it's you getting hit."],
    blasters: [
      /* v1 */ "Don't blink.",
      /* v2 */ "Charging it up!",
      /* v3 */ "Ray of DEATH!",
      /* v4 */ "Left! Wait, right!",
      /* v5 */ "Feel the stars!"],
    sonic: [
      /* v1 */ "Faster!",
      /* v2 */ "Gotta go FASTER!",
      /* v3 */ "Watch out for the Motobug!",
      /* v4 */ "Go on, grab a ring!",
      /* v5 */ "Green Hill Zone, baby!"],
    kablooey: [
      /* v1 */ "Wait for it...",
      /* v2 */ "Three... two...",
      /* v3 */ "Big one coming in!",
      /* v4 */ "KA-",
      /* v5 */ "There goes the star, BOOM!"],
    theworld: [
      /* v1 */ "WRYYY!",
      /* v2 */ "ZA WARUDO!",
      /* v3 */ "Muda muda muda!",
      /* v4 */ "Time is MINE!",
      /* v5 */ "You thought it was a normal attack, but it was me, Galaxi!"],
    mario: [
      /* v1 */ "Mamma mia!",
      /* v2 */ "Wahoo!",
      /* v3 */ "Here we go!",
      /* v4 */ "Watch the pipe!",
      /* v5 */ "Let's-a go!"],
  },
  // M02 · 40% of the time a random thought replaces M01 (only in attacks that have an M01 shout)
  chatter: [
    /* v1 */ ["Fun fact, this fight took me longer to make than my last video did."],
    /* v2 */ ["I should probably be editing right now.", "...This is way more fun though, so."],
    /* v3 */ ["Have you ever tried Create?", "Why am I asking, you're on MY website.", "'Course you have."],
    /* v4 */ ["My modpack crashed like four times while I was making this,", "which, honestly, worth it."],
    /* v5 */ ["Do red arrows in thumbnails still work?", "...Asking for a friend."],
    /* v6 */ ["I wonder how many people actually found this.", "...'Cause I think it's like five of you."],
    /* v7 */ ["Cobblemon or Pixelmon?", "...Actually don't answer that, people get really heated."],
    /* v8 */ ["This would make a pretty great Short.", "Like fifteen seconds of it, tops."],
    /* v9 */ ["If you clip this, tag me."],
    /* v10 */ ["I've been staring at this sprite for like three hours.", "I think it's staring back at me."],
    /* v11 */ ["Sodium or OptiFine?", "...Wrong answer, whatever you said."],
    /* v12 */ ["I've got my render distance on 32 chunks,", "and my frame rate is, uh, yes."],
    /* v13 */ ["Is it weird that I'm narrating my own boss fight?", "...Don't answer that one either."],
    /* v14 */ ["Back in my day, we mined with our hands.", "...And by back in my day I mean last week."],
    /* v15 */ ["Oh, shoutout to everyone in the Discord,", "especially the ones who never go to sleep."],
    /* v16 */ ["Should I add a second phase to this?", "...Don't give me ideas."],
    /* v17 */ ["My Backrooms mod has better lighting than this fight does.", "...Don't tell anyone."],
    /* v18 */ ["I reckon people just don't get creepers.", "I relate to that a bit."],
    /* v19 */ ["Thanks for watching this far, and if you...", "...wait, this isn't a video."],
    /* v20 */ ["Hold on, I think I left a render going.", "...It can wait."]],
  // M03 · after you close the crashed window (V05) he is half SANS: 60% of the time these replace M01/M02
  sans: [
    /* v1 */ ["what? you think i'm just gonna stand here and take it?"],
    /* v2 */ ["heh heh heh...", "that one's your fault, you know?"],
    /* v3 */ ["you can't understand how this feels."],
    /* v4 */ ["... or am i just making excuses 'cause i'm lazy...?", "hell if i know."],
    /* v5 */ ["welp, it was worth a shot.", "guess you like doing things the hard way, huh?"],
    /* v6 */ ["you're gonna get so bored sitting here.", "like, eventually you'll just quit."],
    /* v7 */ ["i know your type."],
    /* v8 */ ["it's not gonna BE your turn. ever."],
    /* v9 */ ["heh heh heh... ya get it?"],
    /* v10 */ ["don't say i didn't warn you."],
    /* v11 */ ["you ready?"],
    /* v12 */ ["here we go."]], // SANS's genocide battle lines (UNDERTALE's lang_en.json, obj_sansb / obj_sansb_body)
  // the Lorem attack: the fake menu's box line, then his bubble. Claude placeholders for Galaxi to reword
  // M04 · Lorem attack (T05): fake = narrator line in the pretend menu, idea = his bubble 2s later as he takes over
  lorem: {
    fake: ["* Galaxi is kind of lost in thought.", "* Galaxi is thinking really, really hard.", "* Galaxi is staring off at nothing."],
    idea: ["I'm gonna try something new.", "Actually, hang on, let me try something.", "Wait, I've got a new idea."],
  },
  // the Mario warp secret: what he screams while you beat him up [ms after you warp, line]
  // M05 · Mario secret (press Down on the 4th pipe): screams = while the heart beats him up, end = see E01
  warp: {
    screams: [[1700, "AUGHG!"], [2800, "Oh my gosh, this HURTS!"], [4000, "How did you even DO that?!"], [5300, "I can't go out like this!"], [6500, "NOOOO!!"]],
    // the ending's box lines after that (drafts for Galaxi to approve): the narrator didn't know either, and gets nervous about itself
    end: ["* You had no idea you could even do that.", "* ...Hell, I didn't know you could do that.", "* Wait. Can you do that to me too?", "* ...", "* Please don't."],
  },

  // ---- your pick on the menu: what Galaxi says before his next attack (any turn; a turn's own before wins, its otherwise is the fallback).
  // nth(foe, pick, [1st time, 2nd time, ...]): after the list runs out it picks one of the later ones at random
  // ==== R. YOUR PICK (his bubble before the next attack, story mode only) ====
  // In a list, position = how many times you've made that pick this fight; past the end, a later one comes back at random
  react: {
    // R01 · you attacked. In order: first time he's at 35% HP or less; you missed; near-perfect hit (28+); else by times picked
    FIGHT: foe => {
      if (foe.hp <= foe.max * .35 && !foe.flags.ow) { foe.flags.ow = true; return one(
        /* v1 */ ["Okay, OW.", "Can we just talk about this?", "...No? Alright."],
        /* v2 */ ["Ow! Hey!", "Time out, time out!", "...There's no time outs in this, are there."],
        /* v3 */ ["Holy cow, that's a lot of damage.", "Can I get like a little break or something?", "...No? Cool, cool."]); }
      if (!foe.lastHit) return any([
        /* v1 */ ["Ha! You missed!", "...Which makes sense, 'cause I'm TURBO."],
        /* v2 */ ["Do you want me to just stand still?", "'Cause I'm probably not gonna."],
        /* v3 */ ["Miss!", "Skill issue."]]);
      if (foe.lastHit >= 28) return any([
        /* v1 */ ["OUCH!", "Careful, you're gonna RUIN my designer clothes...", "and my sex appeal, while you're at it.", "Anyway..."],
        /* v2 */ ["Hey, not the face!", "I kind of need that for the thumbnails.", "Nah I'm kidding, I'm PURELY fictional.", "Reality couldn't hold these sweet curves..."]]); // a near-perfect hit
      return nth(foe, "FIGHT", [
        /* 1st pick */ one(
          /* v1 */ ["You just don't know when to quit, huh?", "Which is fine, I don't either."],
          /* v2 */ ["You're swinging at me already?", "Okay, you're keen. I like that."],
          /* v3 */ ["Oh, we're FIGHTING fighting?", "Awesome, yeah, love that for me."]),
        /* 2nd pick */ ["That tickled.", "...Like a lot. It tickled really bad."],
        /* 3rd pick */ ["Is that all you've got?", "...Please say yes."],
        /* 4th pick */ ["You know I have to edit this later, right?"]]);
    },
    // R02 · you picked Check
    Check: foe => nth(foe, "Check", [
      /* 1st pick */ one(
        /* v1 */ ["Did you just check me out?", "I have a girlfriend, you know..."],
        /* v2 */ ["Checking my stats?", "Which, they're way better in person anyway."],
        /* v3 */ ["Did you just check me out?", "Rude, I'm taken."]),
      /* 2nd pick */ ["You're checking me out AGAIN?", "Oh, I'm so telling her about this."],
      /* 3rd pick */ ["Just take a picture, it'll last you longer.", "Like, way longer."],
      /* 4th pick */ ["Stop reading my stats!", "Those are meant to be private!"]]),
    // R03 · you complimented him
    Compliment: foe => nth(foe, "Compliment", [
      /* 1st pick */ one(
        /* v1 */ ["You're being so friendly, ... why?", { text: "Why are you SO friendly?!", shake: true }],
        /* v2 */ ["Aw, stop it.", { text: "No, seriously, STOP, I'm meant to be the boss here!", shake: true }]),
      /* 2nd pick */ ["Stop it.", "...No wait, you can keep going."],
      /* 3rd pick */ ["I'm not blushing!", "That's just the RGB doing that."],
      /* 4th pick */ ["You're doing this on purpose, aren't you?", { text: "...It's working.", shake: true }]]),
    // R04 · you hit Subscribe
    Subscribe: foe => nth(foe, "Subscribe", [
      /* 1st pick */ one(
        /* v1 */ ["Sorry, force of habit..."],
        /* v2 */ ["...Sorry, I say that so much it just comes out."],
        /* v3 */ ["Ignore that. Muscle memory."]),
      /* 2nd pick */ ["You can't subscribe twice.", "Trust me, I've checked."],
      /* 3rd pick */ ["Did you just ring the bell?", "...All notifications?", "Okay, that's really sweet, actually. Stop it."]]),
    // R05 · you asked for mods. null = he says nothing the 1st time (the turn's otherwise plays)
    "Ask for mods": foe => nth(foe, "Ask for mods", [
      /* 1st pick */ null,
      /* 2nd pick */ ["Okay okay, I'll give you a proper one.", "Create. It's gonna be Create every time."],
      /* 3rd pick */ ["I review mods for a living, you know.", "Like, the videos are right there."]]),
    // R06 · you asked him to heal you. null = nothing the 1st time
    "Heal me": foe => nth(foe, "Heal me", [
      /* 1st pick */ null,
      /* 2nd pick */ ["Yeah, still no."],
      /* 3rd pick */ ["Heal yourself, I'm busy being a boss."]]),
    // R07 · you ate the Golden Carrot
    "Golden Carrot": one(
      /* v1 */ ["That's the best food in the game, by the way.", "I think..."],
      /* v2 */ ["Oh, Golden Carrots, those are so good.", "...Well, that's what the wiki says."],
      /* v3 */ ["That's got like the best saturation in the game.", "...Don't fact check me."]),
    // R08 · you drank the Energy Drink
    "Energy Drink": one(
      /* v1 */ ["I used to drink like 3 of those a day!", "That's your fun fact ... lol."],
      /* v2 */ ["I used to pretty much live off those.", "...Don't tell my doctor."],
      /* v3 */ ["Oh, that's my editing fuel right there.", "...Was. It WAS my editing fuel."]),
    // R09 · you picked Spare while SPARE isn't yellow; the next attack runs faster
    Spare: foe => nth(foe, "Spare", [
      /* 1st pick */ [one(
        /* v1 */ "Is that really how little you think of me?",
        /* v2 */ "You think I'm THAT easy?",
        /* v3 */ "Spare me? SPARE ME?"), one(
          /* v1 */ "I should teach kids like you a lesson...",
          /* v2 */ "You know what? I'll show YOU a lesson...",
          /* v3 */ "Okay. Gloves are coming off..."), { text: "Let's speed things up!", sound: V.letsspeeditup }],
      /* 2nd pick */ ["Again?!", "You really reckon I'm a pushover, huh?"],
      /* 3rd pick */ ["Keep pressing it.", "See what happens."]]), // then the attack runs at spareRush
  },
  // the menu's flavor line after that attack, by the same pick (otherwise the turn's own flavor)
  // R10 · narrator's line on the menu after that next attack, by the same pick (replaces the turn's flavor)
  reactFlavor: {
    "Heal me": foe => nth(foe, "Heal me", [
      /* 1st pick */ one(
        /* v1 */ "* Galaxi doesn't wanna heal you, by the way.",
        /* v2 */ "* Galaxi is acting like he doesn't know how to heal."),
      /* 2nd pick */ "* Galaxi still doesn't wanna heal you.",
      /* 3rd pick */ "* Galaxi is being really stubborn about this."]),
    "Golden Carrot": one(
      /* v1 */ "* Galaxi is larping as the Minecraft wiki.",
      /* v2 */ "* Galaxi is quoting a wiki he only skimmed."), "Energy Drink": one(
        /* v1 */ "* You think Galaxi's a bit hooked on caffeine.",
        /* v2 */ "* Galaxi's eye is twitching a little bit.") },

  // ---- ACT: the box lines for each act
  // ==== C. ACT (big box, the moment you pick it) ====
  acts: {
    // C01 · Check: his stats, by how many times you've checked
    Check: foe => nth(foe, "Check", [
      /* 1st pick */ ["* GALAXI - ATK 5 DEF 1", one(
        /* v1 */ "* Finds cool Minecraft mods and even makes some.",
        /* v2 */ "* Reviews mods for a living, so he has opinions.",
        /* v3 */ "* Way too online, and pretty proud of it.")],
      /* 2nd pick */ ["* GALAXI - ATK 5 DEF 1", "* Still finding the best Minecraft mods.", "* Making his own ones as well, when he can."],
      /* 3rd pick */ [{ text: "Who's that Pokemon?", sound: V.whosthatpokemon, bubble: true }, "* It's Galaxi.", "* Yeah, it's just Galaxi."]]),
    // C02 · Compliment, by times picked. aha = his voice line that ends each one
    Compliment: foe => { const aha = { text: "Aha!", sound: V.ahaha, bubble: true };
      return nth(foe, "Compliment", [
        /* 1st pick */ [one(
          /* v1 */ "* You tell Galaxi his videos go so hard.",
          /* v2 */ "* You tell Galaxi his editing is crazy good."), aha],
        /* 2nd pick */ [one(
          /* v1 */ "* You tell Galaxi his thumbnails are clean.",
          /* v2 */ "* You tell Galaxi he's got a soothing voice."), aha],
        /* 3rd pick */ ["* You tell Galaxi his mods never crash.", "* ...They do, but he'll take it.", aha],
        /* 4th pick */ [one(
          /* v1 */ "* You tell Galaxi he's your favourite YouTuber.",
          /* v2 */ "* You tell Galaxi he got you into mods."), aha]]); },
    // C03 · first Subscribe
    subscribe: [one(
      /* v1 */ "* You absolutely smash that subscribe button.",
      /* v2 */ "* You hit subscribe really, really hard."), { text: "Like and subscribe!", sound: V.likeandsubscribe, bubble: true }],
    // C04 · Subscribe when already subscribed (2nd time)
    subscribedAgain: [one(
      /* v1 */ "* You're already subscribed, though.",
      /* v2 */ "* You try subscribing again, but YouTube won't let you."), { text: "Blurple!", sound: V.blurple, bubble: true }],
    // C05 · Subscribe 3rd time and after
    subscribedThird: ["* You go and hit the bell.", "* All notifications as well.", { text: "Blurple!", sound: V.blurple, bubble: true }],
    // C06 · Ask for mods, by times picked
    "Ask for mods": foe => nth(foe, "Ask for mods", [
      /* 1st pick */ ["* You ask for a mod recommendation.", { text: "Adventure Time!", sound: V.adventuretime, bubble: true }, one(
        /* v1 */ "* ...which isn't a mod.",
        /* v2 */ "* ...and it's just a cartoon.")],
      /* 2nd pick */ ["* You ask for a REAL mod recommendation.", { text: "Adventure Time!", sound: V.adventuretime, bubble: true }, "* He's definitely doing this on purpose."],
      /* 3rd pick */ ["* You decide to ask one more time.", one(
        /* v1 */ "* Galaxi pretends he can't hear you.",
        /* v2 */ "* Galaxi starts humming really loud over you.")]]),
    // C07 · Heal me (he never does), by times picked
    "Heal me": foe => nth(foe, "Heal me", [
      /* 1st pick */ ["* You ask Galaxi to heal you.", { text: "I'd heal you but I don't want to.", sound: V.idhealyoubutidontwantto, bubble: true }],
      /* 2nd pick */ ["* You ask Galaxi to heal you. Nicely.", { text: "I'd heal you but I don't want to.", sound: V.idhealyoubutidontwantto, bubble: true }, "* Word for word, same voice and everything."],
      /* 3rd pick */ one(
        /* v1 */ ["* You straight up beg him.", "* Galaxi just looks the other way."],
        /* v2 */ ["* You get down on your knees for it.", "* Galaxi's suddenly got something on his phone."])]),
  },
  // ---- ITEM: extra lines when you use one
  // ==== I. ITEM (big box, after '* You ate the ...' and the HP line) ====
  items: {
    // I01 · eating the Diamond
    "Actual Diamond": { text: "Gobble Gobble!", sound: V.gobblegobble, bubble: true } ,
    // I02 · drinking the Energy Drink
    "Energy Drink": one(
      /* v1 */ "* You're feeling chronically online now.",
      /* v2 */ "* Pretty sure you can hear the colour orange.") ,
  },
  // ---- the menu's own box lines
  // ==== B. THE MENU'S OWN BOX LINES ====
  box: {
    // B01 · ITEM with nothing left
    noItems: "* You've got no items left.",
    // B02 · using any item: what you ate, then HP maxed or HP recovered
    ate: (verb, name) => `* You ${verb} the ${name}.`,
    maxed: "* Your HP got maxed out.",
    healed: heal => `* You got ${heal} HP back!`,
    // only shown if the matching line under endings is deleted
    // B03 · spares for E04 / E03 / E05
    fled: "* You ran away.",
    cantSpare: "* ...",
    died: "Stay determined!",
  },

  // ---- lines that can come up before any attack, ahead of the react lines: retries (by how many times you've died this visit),
  // your HP getting low, and Galaxi running out of attacks (each time the turns start over)
  // ==== S. ASIDES (his bubble before any attack, ahead of T and R lines) ====
  // S01 ten deaths · S02 retry number 1 to 5 (by deaths this visit) · S03 6th retry onwards · retries only on a plain Z retry
  // S04 turns looped once · S05 twice · S06 three times or more · S07 first time your HP is 6 or less in a fight
  aside: ({ foe, player, turn, deaths, story, first }) => {
    const out = [];
    if (first && !story && deaths) out.push(...vary(deaths === 10 ? one(
      /* v1 */ ["...That's ten times you've died now.", "Like, are you alright?"],
      /* v2 */ ["You're on ten deaths.", "I'm kind of impressed, I think?"])
      : [
        /* 1st death */ one(
          /* v1 */ ["Back already?"],
          /* v2 */ ["Oh, you're back."],
          /* v3 */ ["Well, that was quick."]),
        /* 2nd death */ one(
          /* v1 */ ["You again!", "I mean, I do like the attention."],
          /* v2 */ ["Oh, hi again!", "I didn't miss you, by the way."]),
        /* 3rd death */ one(
          /* v1 */ ["Third time's the charm, right?", "...For me, I mean. Good for me."],
          /* v2 */ ["Third try!", "My lucky number, so bad news for you."]),
        /* 4th death */ one(
          /* v1 */ ["Do you want a hint?", "Don't stand in the white stuff."],
          /* v2 */ ["Need a little tip?", "So when the thing comes at you, move."]),
        /* 5th death */ one(
          /* v1 */ ["Okay, we've been here a while now.", "I'm getting kinda hungry, to be honest."],
          /* v2 */ ["We've been at this for ages.", "Should we get a snack or something?", "...No? Alright."])][deaths - 1]
      || any([
        /* v1 */ ["Respawning any%."],
        /* v2 */ ["I'm so putting this in a video."],
        /* v3 */ ["You'll get it eventually.", "...Probably."]])));
    if (foe.loop && turn % window.GALAXI_BOSS.turns.length === 0) out.push(...vary(foe.loop === 1 ? one(
      /* v1 */ ["...", "So... I've kind of run out of attacks.", "I didn't think you'd get this far.", "Uh... you can have the same ones again!"],
      /* v2 */ ["...", "So I've got nothing left.", "I really thought you'd be dead by now.", "Uh... encore!"])
      : foe.loop === 2 ? one(
        /* v1 */ ["Seriously? Round three?", "I'm so tired, man.", "Do you know how long these took to make?"],
        /* v2 */ ["Round THREE?", "I've got nothing in the tank over here.", "These took ages to make, you know."])
      : any([
        /* v1 */ ["I'm gonna have to make a sequel at this rate."],
        /* v2 */ ["Season 2 when?"],
        /* v3 */ ["You're just here to get content out of me, hey."]])));
    if (player.hp <= 6 && !foe.flags.low) { foe.flags.low = true; out.push(...any([["You're looking kinda red.", "...Your heart, I mean. The little one."], ["You're so low!", "I don't care, I'm the boss. Just saying."]])); }
    return out;
  },

  // ---- after an attack you took no hits on (perfect, by attack), 3 in a row (streak), or a beating (beaten)
  // ==== L. AFTER AN ATTACK (his bubble, story mode only; one exchange is picked from the list) ====
  // L01 perfect · you took no hits, by attack · L02 streak · 3+ no-hit attacks in a row (half the time)
  // L03 beaten · you took 8+ damage (half the time)
  lines: {
    // L01
    perfect: { // you took no hits: he's impressed for one line, then covers it with a playful dig
      pokeball: [
        /* v1 */ ["Wild LOSER used DODGE.", "It's super effective.", "...", "You're not a gym leader, mate."],
        /* v2 */ ["Not even ONE?", "Pikachu, we're having words later.", "...You as well, tryhard."],
        /* v3 */ ["You dodged a Poke Ball?", "So you've done this before.", "...Like heaps. No-lifer."],
        /* v4 */ ["Okay, Pikachu's going back in the PC.", "...You can get in there as well."],
        /* v5 */ ["That's it, I'm evolving him.", "...Wait, I don't have a Thunder Stone.", "Stop laughing."]],
      blasters: [
        /* v1 */ ["You dodged the Ray of Death?", "I called it that for a REASON.", "...Show-off."],
        /* v2 */ ["I didn't even scratch you.", "Do you ever go outside?"],
        /* v3 */ ["Those blasters took me ages to draw!", "And you just walked around them like nothing.", "I'm a bit hurt."],
        /* v4 */ ["You've DEFINITELY played Undertale before.", "...Dork."],
        /* v5 */ ["You know what? I'm renaming it.", "Ray of Mild Inconvenience.", "Happy now, sweatlord?"]],
      sonic: [
        /* v1 */ ["Okay, you're quite fast.", "I mean you're no Sonic.", "...You're like a Sonic fan fast. That's worse."],
        /* v2 */ ["You didn't even grab the rings?", "...Who hurt you?"],
        /* v3 */ ["There's only two lanes!", "How are you this annoying with two lanes?"],
        /* v4 */ ["You've done Green Hill before, huh.", "...Speedrunner energy. Gross."],
        /* v5 */ ["Sonic would be so proud.", "...He's got shocking taste in people."]],
      lorem: [
        /* v1 */ ["You actually read all that?", "...Nerd."],
        /* v2 */ ["Wait, you followed the BLUE ones?", "Those were meant to be my secret, you cheater."],
        /* v3 */ ["Lorem ipsum, dolor sit... you're good.", "I'm pretty sure that's Latin for 'touch grass'.", "Don't look it up."],
        /* v4 */ ["Do you read the terms and conditions too?", "...Of course you do."]],
      kablooey: [
        /* v1 */ ["You're meant to be in the kablooey!", "...Party pooper."],
        /* v2 */ ["Not even the big one?", "I saved the big one for last!", "Menace."],
        /* v3 */ ["That was my finale!", "...And you've wrecked it, you goober."],
        /* v4 */ ["Who taught you to dodge like that?", "...Actually, I don't wanna know."]],
      theworld: [
        /* v1 */ ["You moved in stopped time?!", "That's not how The World works!", "...JoJo nerd."],
        /* v2 */ ["Even DIO would've hit you by now.", "...And DIO's a loser, so what's that make you?"],
        /* v3 */ ["Next time I'm stopping time for longer.", "Like nine seconds or something.", "...Don't correct me, wiki reader."],
        /* v4 */ ["Are you a Joestar or something?", "...You've got the pose for it. Weirdo."]],
      mario: [
        /* v1 */ ["Not a single hit?", "Okay, speedrunner.", "...That wasn't a compliment."],
        /* v2 */ ["You beat 1-1 like it was nothing.", "...I mean it's only 1-1, but come on.", "Frame-perfect freak."],
        /* v3 */ ["Did you get all the coins as well?", "...Nah, you did. I know you did. Completionist."],
        /* v4 */ ["Thank you so much for playing my game!", "...Wait, wrong line.", "Get off my game."]],
    },
    // L02
    streak: [
      /* v1 */ ["You haven't been hit in three attacks now.", "Are you hacking?", "...Are you Sans?", "Lazybones."],
      /* v2 */ ["Your keyboard's on fire, isn't it?", "...How much have you practised this? Go outside."],
      /* v3 */ ["I'm calling the mods.", "...Not the modding kind.", "I mean the guys who ban cheaters.", "Which would be you,", "ya cheater."],
      /* v4 */ ["Stop being good at my game!", "I made this one!", "...Go make your own and be good at that."],
      /* v5 */ ["Is this a no-hit run?", "Are you RECORDING this?", "...Clip farmer."]],
    // L03
    beaten: [
      /* v1 */ ["Ha! Did you feel that one?"],
      /* v2 */ ["Oh, that's gonna leave a mark."],
      /* v3 */ ["Maybe try dodging?", "Just an idea I had."],
      /* v4 */ ["Don't worry, I'll edit that part out."],
      /* v5 */ ["Do you want me to slow down?", "...Too bad."],
      /* v6 */ ["That's going in the highlights."],
      /* v7 */ ["Oof.", "I might have to use that for the thumbnail."],
      /* v8 */ [{ text: "I'd heal you but I don't want to.", sound: V.idhealyoubutidontwantto }],
      /* v9 */ ["Respawn point's that way."],
      /* v10 */ ["You're playing on Hardcore, by the way.", "Did I not mention that?"],
      /* v11 */ ["Hey, you're doing great.", "...at getting hit, mostly."]],
  },

  // ---- giving up: after the attack that follows your 4th Compliment (say), then the menu (flavor) with SPARE yellow; spared: when you pick Spare
  // ==== G. GIVING UP (after the attack that follows your 4th Compliment) ====
  concede: {
    // G01 · he quits: said in order, each one(...) picks its own variant
    say: [one(
      /* v1 */ "You're no fun!",
      /* v2 */ "Oh my gosh. You're SO annoying.",
      /* v3 */ "You're ruining my boss fight!"), one(
        /* v1 */ "Why- WHY are you so NICE all the time?",
        /* v2 */ "Why are you being so NICE to me?!",
        /* v3 */ "Who's NICE in a boss fight?!"),
      one(
        /* v1 */ "Just... Just go! I quit!",
        /* v2 */ "Fine! FINE! Have it, I don't care!",
        /* v3 */ "That's it, I'm going!"), one(
          /* v1 */ "Do you... do you wanna be my friend?",
          /* v2 */ "...Can we be friends?",
          /* v3 */ "So... friends?"), "...", "... No?", "...", one(
            /* v1 */ "... Okay...",
            /* v2 */ "... Cool. Cool cool cool.",
            /* v3 */ "... That's fine...")],
    // G02 · narrator on the menu, SPARE now yellow
    flavor: one(
      /* v1 */ "* Galaxi's gone a bit red.",
      /* v2 */ "* Galaxi is just staring at his shoes.",
      /* v3 */ "* Galaxi is pretending nothing happened."),
    // G03 · you pick the yellow Spare (then E02 plays)
    spared: one(
      /* v1 */ ["...", "...", { text: "OKAY!", shake: true }, "You can have it.", "Jeez."],
      /* v2 */ ["...", "...", { text: "FINE!", shake: true }, "You win.", "Happy now?"],
      /* v3 */ ["...", { text: "...ALRIGHT!", shake: true }, "I'm giving up, alright?", "Don't tell anyone about this."]),
  },

  // ---- endings ----
  // All dialogue approved by Galaxi (2026-10-09)
  // ==== E. ENDINGS ====
  endings: {
    // his last words, then { dust: true } turns him to dust, then the box lines (foe.flags.warp: beaten by the Mario warp secret)
    // E01 · his HP hits 0. Skips 'Good grief.' after the Mario secret and uses warp.end; extra line if you ever complimented him
    onWin: foe => [...(foe.flags.warp ? [] : [{ text: "Good grief.", sound: V.goodgrief, bubble: true }]), ...(foe.flags.nice ? [one(
      /* v1 */ "* Galaxi feels a little bit betrayed.",
      /* v2 */ "* Galaxi really thought you were bluffing.")] : []), { text: "Thanks for watching!", sound: V.thanksforwatching, bubble: true }, { dust: true }, "* YOU WON!", ...(foe.flags.warp ? GALAXI_TALK.warp.end : ["* You got 0 EXP and you killed Galaxi.", "* He's properly gone.", "* ...I don't think he's coming back."])],
    // E02 · you spared him, after G03
    onSpare: foe => [{ text: "This boss thing is fun!", sound: V.thidbossthingisfun, bubble: true }, "* YOU WON!", one(
      /* v1 */ "* You decided to spare Galaxi.",
      /* v2 */ "* So I guess you and Galaxi are mates now?"), { text: "Thanks for watching!", sound: V.thanksforwatching, bubble: true }],
    // E03 · Spare before he's given up (then he attacks)
    notSpareable: { text: "You're joking, right?", sound: V.yourejokingright, bubble: true },
    // E04 · you fled
    onFlee: { text: "You're kidding!", sound: V.yourekidding, bubble: true },
    // E05 · your HP hits 0: typed on the Game Over screen
    onDeath: "Eventuality!",
  },

  // ---- the meta events (assets/egg/events/) ----
  // ==== V. META EVENTS (3-4 a fight on PC, on his turn) ====
  events: {
    // assets/egg/events/badtake.js
    // V01 · Bad take: your first no-hit attack gets re-recorded
    badtake: {
      // V01a · tooClean: right after your clean attack, over the rewind
      tooClean: one(
        /* v1 */ "That was too clean, do it again.",
        /* v2 */ "That's too clean... sorry, I wanna clip farm this.",
        /* v3 */ "Nope, way too clean. Run it back.",
        /* v4 */ "Yeah that's too clean for the thumbnail. Again."),
      // V01b · after take 2: you took no hits / you got hit
      take2Clean: one(
        /* v1 */ ["...Alright.", "We'll just use that one."],
        /* v2 */ ["Hm. Okay.", "Yeah, I can use that one."]),
      take2Hit: one(
        /* v1 */ ["See? Way better.", "That's the one we're using."],
        /* v2 */ ["See? So much better."]),
      // V01c · narrator on the menu afterwards
      flavor: one(
        /* v1 */ "* Galaxi redid that one and take 2 came out faster.",
        /* v2 */ "* Galaxi said too clean and went again at 1.15x.",
        /* v3 */ "* You got that attack twice. Second one was quicker."),
    },
    // assets/egg/events/demonetized.js
    // V02 · Demonetized: press Z on every 4th beat
    demonetized: {
      // V02a · before the attack: explains the rule
      lines: one(
        /* v1 */ ["Wait, this next bit isn't really ad friendly.", "So you're gonna have to bleep it yourself.", "Every fourth beat, alright?"],
        // draft
        /* v2 */ ["Uh oh. YouTube's watching.", "Just bleep yourself on the beat, okay?", "Every fourth one. Z, Enter, whatever."],
        // draft
        /* v3 */ ["This attack's about to get demonetized...", "Unless you wanna bleep it for me.", "It's every fourth beat."]),
      // V02b · narrator afterwards
      flavor: one(
        /* v1 */ "* You bleeped yourself on beat. Mostly.",
        /* v2 */ "* You censored that whole thing for the advertisers.",
        /* v3 */ "* You stayed on beat and YouTube's still grumpy."), // draft
      // V02c · you missed a bleep (at most every 3s)
      missed: one(
        /* v1 */ "You missed the bleep!",
        /* v2 */ "I asked you to do one bleep!",
        /* v3 */ "The advertisers heard that!"), // draft
    },
    // assets/egg/events/patchnotes.js
    // V03 · Patch notes: one random rule change. Said before the attack; up = the number went up, down = went down
    patchnotes: {
      // V03a · attack speed
      speed: { up: one(
        /* v1 */ ["Quick patch!", "I just cranked the attack speed."],
        /* v2 */ ["Hotfix incoming.", "I've sped it all up, so pay attention."],
        /* v3 */ ["Patch day!", "I turned the tick rate up."]),
        down: one(
          /* v1 */ ["Quick patch!", "Slowed everything down.", "...", "Why did I do that?"],
          /* v2 */ ["Hotfix incoming.", "Server's lagging, so everything's slower."],
          /* v3 */ ["Patch day!", "I've put it in slow-mo, you know, for replays."]) },
      // V03b · your heart's speed
      soulSpeed: { up: one(
        /* v1 */ ["Quick patch!", "Buffed your heart speed."],
        /* v2 */ ["Hotfix incoming.", "...Wait, that just made you faster.", "Whoops."]),
        down: one(
          /* v1 */ ["Quick patch!", "Nerfed your heart speed."],
          /* v2 */ ["Hotfix incoming.", "Your heart's a bit slower now."],
          /* v3 */ ["Patch day!", "I did some balancing, mainly on you."]) },
      // V03c · your heart's size
      soulSize: { up: one(
        /* v1 */ ["Quick patch!", "I made your heart bigger.", "So now I can hit it easier."],
        /* v2 */ ["Patch day!", "Your heart's huge now.", "...Is that a buff or a nerf?"]),
        down: one(
          /* v1 */ ["Quick patch!", "Shrunk your heart.", "...Wait. That just helps you."],
          /* v2 */ ["Hotfix incoming.", "Tiny little heart now.", "...Why did I do that?"]) },
      // V03d · box size
      boxScale: { up: one(
        /* v1 */ ["Quick patch!", "I gave you a bigger box.", "...", "Why did I do that?"],
        /* v2 */ ["Patch day!", "Heaps of room to get hit in now."]),
        down: one(
          /* v1 */ ["Quick patch!", "You had way too much room in there."],
          /* v2 */ ["Hotfix incoming.", "I shrunk your box. It's cosy in there, hey?"],
          /* v3 */ ["Patch day!", "You've got less room now, so good luck."]) },
      // V03e · box width
      boxW: { up: one(
        /* v1 */ ["Quick patch!", "I uh, stretched the box out."],
        /* v2 */ ["Patch day!", "So the box is wider now.", "...I don't know why I did that."]),
        down: one(
          /* v1 */ ["Quick patch!", "Squished your box a bit."],
          /* v2 */ ["Hotfix incoming.", "That box was bugging me, it was so wide."]) },
      // V03f · box height
      boxH: { up: one(
        ["Quick patch!", "Your box is taller now, I think."]),
        down: one(
          /* v1 */ ["Quick patch!", "Sat on your box."],
          /* v2 */ ["Hotfix incoming.", "You've got way less room up top, so like, duck."]) },
      // V03g · bullet size
      bulletScale: { up: one(
        /* v1 */ ["Quick patch!", "My bullets got buffed."],
        /* v2 */ ["Hotfix incoming.", "The bullets are bigger now, so have fun with that."],
        /* v3 */ ["Patch day!", "I made these guys chunkier."]),
        down: one(
          /* v1 */ ["Quick patch!", "Smaller bullets I guess?"],
          /* v2 */ ["Hotfix incoming.", "...Wait, that just helps you.", "Whoops."],
          /* v3 */ ["Patch day!", "Hang on, did I just nerf myself?", "...", "Who let me push this?"]) },
      // V03h · your max HP
      hp: { up: one(
        /* v1 */ ["Quick patch!", "You get some more max HP.", "...Don't get used to it."],
        /* v2 */ ["Patch day!", "I gave you more health.", "...Why would I do that?"]),
        down: one(
          /* v1 */ ["Quick patch!", "Took some of your max HP."],
          /* v2 */ ["Hotfix incoming.", "Your health bar was looking kinda long to me,", "so I chopped a bit off."]) },
      // V03i · time stops twice
      timeStop: one(
        /* v1 */ ["Quick patch!", "So I found a Stand Arrow just lying around.", "Wanna see what it does?"],
        /* v2 */ ["Patch day!", "Look, I found this weird arrow", "and I kinda poked myself with it.", "Check this out."],
        /* v3 */ ["Hotfix incoming.", "Guess who's got a Stand now?", "...It's me."]), // Galaxi's wording
      // V03j · controls inverted
      invert: one(
        /* v1 */ ["Quick patch!", "I flipped your controls."],
        /* v2 */ ["Hotfix incoming.", "Your left is right now, good luck with that."],
        /* v3 */ ["Patch day!", "I swapped your controls around.", "...Wait, did I flip mine too?"]),
      // V03k · narrator afterwards. ver = the random patch number
      flavor: ver => one(
        /* v1 */ `* Patch ${ver} got rolled back. People hated it.`,
        /* v2 */ `* Patch ${ver} lasted like one attack.`,
        /* v3 */ `* They pulled patch ${ver}. Notes are still up though.`),
    },
    // assets/egg/events/uiupdate.js
    // V04 · UI update: the buttons swap places. lines = before the attack, flavor = narrator afterwards
    uiupdate: {
      lines: one(
        /* v1 */ ["I put out a new UI!", "You don't have to say anything."],
        /* v2 */ ["So I've been messing with the menu.", "Don't worry about it."],
        /* v3 */ ["Big UI update!", "I moved stuff around, it's way better now."]),
      flavor: one(
        /* v1 */ "* Galaxi moved the buttons and calls it a redesign.",
        /* v2 */ "* Every button moved. Galaxi reckons that's better.",
        /* v3 */ "* So UI v2.0 is out now, for some reason."),
    },
    // assets/egg/events/crash.js
    // V05 · Fake crash window in place of his attack
    crash: {
      // V05a · you picked Wait 3 times: narrator, then his bubble as the lag attack starts
      waitFlavor: one(
        /* v1 */ "* You mostly got GalaxiUT.exe back.",
        /* v2 */ "* The lag spike's gone, so Galaxi's probably fine.",
        /* v3 */ "* Galaxi has finally stopped buffering."),
      waitSay: one(
        /* v1 */ "Oh, there we go.",
        /* v2 */ "I'm back. Did you miss me?",
        /* v3 */ "Sorry, my thing was buffering."),
      // V05b · you picked Close: narrator line for the SANS reboot (SANS's own line)
      sansFlavor: "* You feel like you're gonna have a bad time.",
      // V05c · SANS intro before the opener attack (a line ending in - gets cut off)
      sansIntro: ["it's a beautiful day outside.", "birds are singing, flowers are blooming...", "on days like these, kids like you...", "Should be burning in hell."],
      // V05d · after the opener, Galaxi surfaces for a moment
      snapOut: ["huh...", "wait, that wasn't my move", "what was that", "sorry I'm back now-"],
      // V05e · SANS takes back over, then the turn ends
      sansEnd: ["i never get why people don't just open with their best attack."],
    },
    // assets/egg/events/boxgrab.js
    // V06 · Box grab: his hands drag the box. lines = before, flavor = after
    boxgrab: {
      lines: one(
        /* v1 */ ["This box is kinda in my way."],
        /* v2 */ ["Let me just...", "move this real quick."],
        /* v3 */ ["Hold on.", "This box is really bugging me."]),
      flavor: one(
        /* v1 */ "* Galaxi put the box back, pretty much.",
        /* v2 */ "* The box is back and Galaxi's acting all innocent.",
        /* v3 */ "* He let go of the box. It's a bit wonky now."),
    },
    // assets/egg/events/thumbnail.js
    // V07 · Thumbnail shot: lines = before, perfect = mid-attack just before the shutter, flavor = after
    thumbnail: {
      lines: one(
        /* v1 */ ["Hold still, I need a thumbnail.", "Do a surprised face."],
        /* v2 */ ["Wait, wait. Thumbnail time.", "Look shocked. Okay, not that shocked."],
        /* v3 */ ["Don't move, I need this for the algorithm.", "Yep, keep doing whatever that is."]),
      perfect: one(
        /* v1 */ "Perfect, that's the one.",
        /* v2 */ "Ohh that's a 10 out of 10 right there.",
        /* v3 */ "Yes! Okay, I'm using that."),
      flavor: one(
        /* v1 */ "* Galaxi got his thumbnail and you look terrified.",
        /* v2 */ "* That picture of you is going on the thumbnail.",
        /* v3 */ "* Click. Your shocked face is the thumbnail now."),
    },
    // assets/egg/events/fakeover.js
    // V08 · Fake Game Over mid-attack: psych = his bubble as it tears away, flavor = narrator afterwards
    fakeover: {
      flavor: one(
        /* v1 */ "* While you panicked, Galaxi snuck himself 10 HP.",
        /* v2 */ "* That Game Over was fake. He healed 10 HP, too.",
        /* v3 */ "* You're not dead, but Galaxi got 10 HP out of it."),
      psych: one(
        /* v1 */ "...psych.",
        /* v2 */ "Gotcha.",
        /* v3 */ "You should've seen your face."),
    },
    // assets/egg/events/confiscate.js
    // V09 · He takes one of your items and eats it, in this order: ask, mine, gobble, react, then flavor on the menu
    // h(...) marks the line where his HP goes up
    confiscate: {
      ask: (an, name) => one(
        /* v1 */ `Wait, is that ${an} ${name}?`,
        /* v2 */ `Ooh, ${name}.`,
        /* v3 */ `That's a pretty nice ${name} you've got there.`),
      mine: one(
        /* v1 */ "Mine now.",
        /* v2 */ "I'll take that.",
        /* v3 */ "Yeah I'm confiscating that."),
      gobble: { text: "Gobble Gobble!", sound: V.gobblegobble },
      react: (name, h) => name === "Energy Drink" ? one(
        /* v1 */ [h("I'm not addicted."), "YOU'RE the one who's addicted."],
        /* v2 */ [h("I'm not addicted,"), "YOU'RE addicted."])
        : name === "Golden Carrot" ? one(
          /* v1 */ [h("This is the best food in the game"), "so no, you can't have any."],
          /* v2 */ [h("Golden Carrot."), "Sorry, it's just too good."])
        : one(
          /* v1 */ [h("Needs salt."), "...Sorry, carry on."],
          /* v2 */ [h("Mm."), "Were you gonna heal with that? Oh."],
          /* v3 */ [h("Tastes like it's been in some nerd's inventory.")]),
      flavor: (name, verb) => `* Galaxi took your ${name} and ${verb} it with his mouth wide open.`,
    },
    // assets/egg/events/restock.js
    // V10 · Restock: free food that is a trap
    restock: {
      // V10a · before the toss
      hungry: one(
        /* v1 */ "You look kinda hungry.",
        /* v2 */ "Do you like, skip breakfast?",
        /* v3 */ "When did you last eat? Seriously."),
      // V10b · as the food flies into your ITEM button
      toss: one(
        /* v1 */ "Here, have some snacks.",
        /* v2 */ "It's free food, don't make it weird.",
        /* v3 */ "Catch!"),
      // V10c · he skips his attack
      onTheHouse: one(
        /* v1 */ "...It's on the house.",
        /* v2 */ "I'll even skip my turn, that's how nice I am.",
        /* v3 */ "No no, go on, eat up."),
      // V10d · narrator on the menu with the free food
      flavor: one(
        /* v1 */ "* Your pockets smell like a bakery now.",
        /* v2 */ "* Galaxi's handing out free food, which is weird.",
        /* v3 */ "* Galaxi gave you free food? Huh."),
      // V10e · you got out of the inventory with no hits
      noHit: one(
        /* v1 */ ["...Did you just speedrun my inventory?"],
        /* v2 */ ["Not even one hit?", "You'd be so good at sorting my chests."],
        /* v3 */ ["Alright, look at you, inventory Tetris champion."]),
      // V10f · you opened ITEM: the trap springs
      gotcha: one(
        /* v1 */ "Gotcha!",
        /* v2 */ "Food fight!",
        /* v3 */ "You thought that was FREE?"),
      // V10g · narrator after the inventory
      trapFlavor: one(
        /* v1 */ "* You feel awfully cubic...",
        /* v2 */ "* That was a Minecraft inventory. Your stuff's fine.",
        /* v3 */ "* You're never taking food off him again."),
      // V10h · mid-inventory, he rearranges the stacks (by how many he lays)
      maze: { easy: one(
        /* v1 */ "Let me just tidy up.",
        /* v2 */ "Okay, cleaning up."), normal: one(
          /* v1 */ "Sorting time.",
          /* v2 */ "Hang on, this needs reorganising."), hard: one(
            /* v1 */ "Okay, hoarder time.",
            /* v2 */ "Look, I collect stuff.") },
      // V10i · he blocks your way with stacks
      wall: one(
        /* v1 */ "Blocked.",
        /* v2 */ "Not that way.",
        /* v3 */ "Nope, that's a wall."),
      // V10j · he picks you up and moves you
      grab: one(
        /* v1 */ "Mine now.",
        /* v2 */ "Shift-click!",
        /* v3 */ "C'mere, I gotta sort you."),
      // V10k · first line inside the inventory
      start: one(
        /* v1 */ "Drag and drop!",
        /* v2 */ "Watch your toes!",
        /* v3 */ "Click and drag, baby!"),
      // V10l · halfway through his moves
      halfway: one(
        /* v1 */ "Inventory management!",
        /* v2 */ "Look how neat that is!",
        /* v3 */ "Sorting time!"),
    },
  },

  // ---- phone: tic-tac-toe instead of the fight. Idea and beats by Galaxi; wording approved by him
  // ==== P. PHONE (touchscreen: tic-tac-toe instead of the fight) ====
  phone: {
    // P01 · after the opening: he notices you're on a phone
    intro: one(
      /* v1 */ ["Wait.", "Are you on your PHONE right now?", "...", "Okay, this is awkward.", "I can't fight you on that, you'd need like three thumbs.", "...",
      "Okay how about this.", "Tic tac toe. First to 3.", "You're X, I'm O. Tap a square."],
      /* v2 */ ["Hold on.", "Is that a PHONE?", "...", "Yeah, no. I can't fight you on a phone.", "It'd be like you're playing in oven mitts.", "...", "Okay, new plan.", "Tic tac toe. First to 3.", "You're X, I'm O. Tap a square."],
      /* v3 */ ["Wait a second.", "You're on mobile, aren't you?", "...", "Well, this is awkward.", "You need a keyboard for my attacks and you've got thumbs.", "...", "Fine, we'll do something else.", "Tic tac toe. First to 3.", "You're X, I'm O. Tap a square."]),
    // P02 · you're about to win on 3x3
    board2: one(
      /* v1 */ ["...", "Okay. OKAY.", "First to 4.", "and I'm making the board bigger, because I can."],
      /* v2 */ ["...", "Nope, I'm not losing like that.", "First to 4.", "Bigger board too, it's my website."]) ,
    // P03 · you're about to win on 5x3
    board3: one(
      /* v1 */ ["No. No no no.", "First to 5!", "5 by 5! Four in a row!", { text: "This is like, my FINAL FORM.", shake: true }],
      /* v2 */ ["No. Absolutely not.", "First to 5!", "Five by five! Four in a row!", { text: "FINAL. FORM.", shake: true }]) ,
    // P04 · while it's his move (35% of the time, may repeat)
    quips: [
      /* v1 */ "Hmm.",
      /* v2 */ "Ooh, bold.",
      /* v3 */ "I see what you're doing.",
      /* v4 */ "Calculated.",
      /* v5 */ "...Okay, that one's a guess."],
    // P05 · you won a round
    roundWin: () => any([
      /* v1 */ ["Hey! I wasn't ready!"],
      /* v2 */ ["Pfft. Beginner's luck."],
      /* v3 */ ["That was only my warm-up.", "...Obviously."]]),
    // P06 · he won a round
    roundLose: () => any([
      /* v1 */ ["Ha! O wins!"],
      /* v2 */ ["Tic tac TOE.", "...It's not a joke, I just like saying it."],
      /* v3 */ ["I'm like, a tic tac toe pro.", "I think..."]]),
    // P07 · draws in a row: 1st, 2nd, ... (a win or loss resets the count)
    draws: [
      /* 1st draw */ one(
        /* v1 */ ["A draw?", "Again. Right now."],
        /* v2 */ ["Tie.", "Again."],
        /* v3 */ ["Nobody wins?", "Boring. Again."]),
      /* 2nd draw */ one(
        /* v1 */ ["Another draw.", "Huh."],
        /* v2 */ ["Two draws.", "...Weird."]),
      /* 3rd draw */ one(
        /* v1 */ ["Three draws in a row?", "Are you copying me?"],
        /* v2 */ ["Three in a row?", "Are you reading my mind or something?"]),
      /* 4th draw */ one(
        /* v1 */ ["Please stop drawing.", "Can one of us just WIN?"],
        /* v2 */ ["Four draws.", "This is getting kinda sad."]),
      /* 5th draw */ one(
        /* v1 */ ["FIVE draws.", "I'm losing my mind."],
        /* v2 */ ["Five. FIVE draws.", "My brain hurts, man."]),
      /* 6th draw */ one(
        /* v1 */ [{ text: "I swear if this happens ONE more time...", shake: true }],
        /* v2 */ [{ text: "One more draw and I'm DONE.", shake: true }])],
    // P08 · one draw more than P07 has lines
    rageQuit: one(
      /* v1 */ [{ text: "THAT'S IT!", shake: true }, "I'm done!", "This game is RIGGED!", "It's a solved game anyway!", { text: "You're kidding!", sound: V.yourekidding }],
      /* v2 */ [{ text: "NOPE!", shake: true }, "I quit!", "Tic tac toe is broken!", "You can look it up, it's SOLVED!", { text: "You're kidding!", sound: V.yourekidding }]),
    // P09 · you won the whole match
    youWin: one(
      /* v1 */ ["...", "I made the board BIGGER.", "And you still won.", "Okay fine, you got me for real.", "Come back on a computer for the real fight!"],
      /* v2 */ ["...", "I made the board bigger. TWICE.", "And you STILL won.", "Alright, you win, I'll give you that.", "Come back on a computer for the real fight!"]),
    // P10 · he won the match. First set: on a bigger board (t.stage). Second set: still on 3x3
    youLose: t => t.stage ? one(
      /* v1 */ ["Ha! I win!", "...Don't look at the board size.", "Come back on a computer if you want a REAL rematch."],
      /* v2 */ ["Ha! I win!", "...The board size had nothing to do with it, by the way.", "Come back on a computer if you want a REAL rematch."])
      : one(
        /* v1 */ ["Ha! I win!", "See, I can still boss you around on a phone.", "Come back on a computer if you want a REAL rematch."],
        /* v2 */ ["Ha! I win!", "I don't even lose on mobile!", "Come back on a computer if you want a REAL rematch."]),
    end: { // the box lines after each ending
      // P11 · box lines after you win
      win: [{ text: "Good grief.", sound: V.goodgrief, bubble: true }, "* YOU WON!", one(
        /* v1 */ "* You beat Galaxi at tic tac toe.",
        /* v2 */ "* Galaxi lost tic tac toe on his own website."), one(
          /* v1 */ "* You even beat him on the 5x5.",
          /* v2 */ "* And he'd made the board bigger."), { text: "Thanks for watching!", sound: V.thanksforwatching, bubble: true }],
      // P12 · box lines after you lose
      lose: ["* You lost to Galaxi at tic tac toe.", one(
        /* v1 */ "* ...Happens to people.",
        /* v2 */ "* ...We don't have to tell anyone."), { text: "Thanks for watching!", sound: V.thanksforwatching, bubble: true }],
      // P13 · box lines after his rage quit
      rage: ["* Galaxi flipped the board.", "* Galaxi rage quit.", one(
        /* v1 */ "* ...So do you win now?",
        /* v2 */ "* ...I think that means you won?"), { text: "Thanks for watching!", sound: V.thanksforwatching, bubble: true }],
    },
  },
};
