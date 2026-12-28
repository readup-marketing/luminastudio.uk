/* Lumina: the 10-minute writing check (online version). Plain JavaScript, no libraries, no cookies, no storage.
   The check and result need no email. The answers the parent taps stay in this page's memory. Only if the parent
   uses the optional "Leave your details" form are first name, email, consent and the result fields sent, and only
   to the Brevo form named in WC_CONFIG.formAction. */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* CONFIG                                                              */
  /* ------------------------------------------------------------------ */
  var WC_CONFIG = {
    /* TODO (Alan): paste the Brevo form action URL for the NEW "Writing check: tuition enquiries" form here, e.g.
       'https://04a36ecb.sibforms.com/serve/XXXX'. It must be a NEW form with its own list ("Writing check: tuition enquiries"), not the book-questions guide form,
       or enquiries would join the guide list and get the guide emails.
       See brevo-wiring.md (in /workspace/lumina/lead-magnet-writing/, kept out of the site folder so it is not published) for the full steps. */
    formAction: 'https://04a36ecb.sibforms.com/serve/MUIFAAT_L0s7y84FklEaT9Qhyh89chxchZLVPD1Abg_07ezuHLtIkOZE3PhkJLaD3S6rP11tkgADQvc3HN48ro8F0BW6Igd78cNLBXClufwy1rKa_OqteIUNWty6VQNrLE3bUvIVKx6ZsKZYIGgqa4BTWxJQZtKbGF-ua0hF9ajGLGHRFiKp-Y5gUAixNQoHpUF15uFC5r_liz9d7Q==',
    /* Safety net: on the real site, never pretend to have sent an email if formAction is still empty. */
    liveHosts: ['luminastudio.uk', 'www.luminastudio.uk']
  };

  /* ------------------------------------------------------------------ */
  /* CONTENT                                                             */
  /* ------------------------------------------------------------------ */
  /* Eight questions for EACH year group (Years 2 to 6), matched to the national curriculum English
     programmes of study for writing (DfE, 2013) and Appendix 2, and for Years 2 and 6 the KS1/KS2
     writing teacher assessment frameworks. Each question carries its own focus-area activity and
     before/after example. The curriculum references are listed in writing-check-copy.md.
     Sent to Brevo as WC_FOCUS1 / WC_FOCUS2: the question title. */
  var QUESTIONS = {
    2: [
      { title: 'Details about the scene', text: 'Does the writing describe what is in the picture with a few details, so it reads as more than a list or a single sentence?', look: 'A few simple sentences that each add something about the scene count as a yes, even if they are short.',
        area: { label: 'Details about the scene', title: 'Add one detail', activity: 'Choose one sentence from their writing. Ask: “What else could you tell me about that?” Help them add one detail, such as a colour, a size or what it is doing, then read the new sentence aloud together.', before: 'There is a door.', after: 'There is an old wooden door in the wall.' } },
      { title: 'Describing words', text: 'Are there describing words that help the reader picture things, such as “the old door”, “the blue butterfly” or “the golden light”?', look: 'One or two describing words or phrases count as a yes. Describing phrases such as “the old wooden door” are even better.',
        area: { label: 'Describing words', title: 'Describe it', activity: 'Point to three things in the picture, such as the door, the butterfly and the lanterns. For each one, ask: “What is it like?” Then ask them to put the describing word in front of the thing, for example “the tall purple flowers”.', before: 'There is a butterfly by the door.', after: 'There is a bright blue butterfly by the old door.' } },
      { title: 'Joining ideas', text: 'Are ideas joined with “and”, “but” or “or”, or with “because”, “when” or “if”? For example: “The door was open because someone had gone in.”', look: 'Joining with “and”, “but” or “or” counts. Using “because”, “when” or “if” at least once is a clear yes.',
        area: { label: 'Joining ideas', title: 'Join the pair', activity: 'Take two short sentences from their writing. Say “because”, “but” and “when” aloud, one at a time. Ask them to pick one and use it to join the two sentences, then read the new sentence aloud.', before: 'The door was open. I could see a light.', after: 'The door was open, so I could see a light inside.' } },
      { title: 'Past or present tense', text: 'Does the writing stay in the same tense, either the past (“I saw”, “the door was open”) or the present (“I can see”, “the door is open”)?', look: 'One slip is fine. If the writing keeps switching between past and present, choose “a bit” or “not yet”.',
        area: { label: 'Past or present tense', title: 'Past or present?', activity: 'Read their writing aloud together. Each time you meet an action word, ask: “Is this happening now, or has it already happened?” If the tenses are mixed, choose one together and change the odd ones out.', before: 'I saw a snail and I can hear birds.', after: 'I saw a snail and I could hear birds.' } },
      { title: 'Sentences that make sense', text: 'Does each sentence make sense when you read it aloud, and do the ideas follow on from each other?', look: 'A missing word or a muddled sentence now and then is “a bit”. If you often cannot tell what a sentence means, choose “not yet”.',
        area: { label: 'Sentences that make sense', title: 'Say it, then write it', activity: 'Ask your child to say one sentence about the picture out loud first. Then ask them to write it down and read it back to check it says what they meant.', before: 'Door open light and garden.', after: 'The door was open and a light was shining in the garden.' } },
      { title: 'Capitals and full stops', text: 'Do most sentences start with a capital letter and end with a full stop? If they asked a question, did they use a question mark?', look: 'Most sentences with a capital letter and a full stop is a yes. Some sentences marked correctly is “a bit”.',
        area: { label: 'Capitals and full stops', title: 'Where does the sentence stop?', activity: 'Read one or two of their sentences aloud together. Ask: “Where does this sentence stop?” Let them add the full stop and the capital letter themselves.', before: 'the door was open it was glowing', after: 'The door was open. It was glowing.' } },
      { title: 'Spelling you can read', text: 'Are most words spelt correctly, or spelt in a way that sounds right, such as “nite” for “night”?', look: 'Spellings that sound right, even if they are not correct, are fine at this age. If many words are hard to work out, choose “not yet”.',
        area: { label: 'Spelling you can read', title: 'Sound it out', activity: 'Pick one word that is hard to read. Say it slowly together and count the sounds on your fingers. Then ask them to write the word again, one sound at a time.', before: 'The gardn was butiful.', after: 'The garden was beautiful.', labels: ['Before (sounds missing)', 'After'] } },
      { title: 'Handwriting and spaces', text: 'Can you read the handwriting easily, with spaces between the words and letters of the right size?', look: 'Letters do not need to be joined yet. If your child told you the description and you wrote it down, skip this question and choose “a bit”.',
        area: { label: 'Handwriting and spaces', title: 'Finger spaces', activity: 'Ask them to copy one of their sentences onto a fresh line. After each word, ask them to put a finger down to make a space. Praise neat letters, not speed.', before: 'Thedoorwasopenandthelightwasshining.', after: 'The door was open and the light was shining.', labels: ['Before (words run together)', 'After'] } },
    ],
    3: [
      { title: 'Details that build a picture', text: 'Does the writing give details that help you picture the scene, such as colours, sizes or what things look like, rather than just naming what is there?', look: 'Several details spread through the writing count as a yes. A few details here and there is “a bit”.',
        area: { label: 'Details that build a picture', title: 'Zoom in', activity: 'Choose one thing in the picture, such as the door or the birdbath. Ask: “If you zoomed in really close, what would you notice?” Jot down two or three of their ideas, then ask them to add one to their writing.', before: 'There is a door and some flowers.', after: 'There is a tall wooden door, and purple flowers grow beside the mossy steps.' } },
      { title: 'Well-chosen words', text: 'Are there words that paint a clearer picture than the plain ones, such as “crept” instead of “went”, or “enormous” instead of “big”?', look: 'A few well-chosen verbs or adjectives count as a yes.',
        area: { label: 'Well-chosen words', title: 'Word swap', activity: 'Find one plain word in their writing, such as “went”, “nice” or “big”. Together, think of three better words. Ask which one paints the best picture, and let them swap it in.', before: 'I went to the door and saw a big snail.', after: 'I crept towards the door and spotted an enormous snail.' } },
      { title: 'Joining words for time and cause', text: 'Did they use words like “when”, “before”, “after” or “because” to join ideas? For example: “When I looked closer, I saw a snail.”', look: 'One or two of these joining words, used correctly, count as a yes. Joining only with “and” or “then” is “a bit”.',
        area: { label: 'Joining words for time and cause', title: 'When? Why?', activity: 'Take one sentence from their writing. Ask “When?” or “Why?” about it, and help them add the answer with “when”, “before”, “after” or “because”.', before: 'I looked at the door. I saw a light.', after: 'When I looked at the door, I saw a light, because it was open a little.' } },
      { title: 'Different sentence openers', text: 'Do the sentences start in different ways, rather than nearly all starting with “I”, “The” or “There”?', look: 'Several different openings, including some that start with a describing word or phrase, count as a yes.',
        area: { label: 'Different sentence openers', title: 'Don’t start with “I”', activity: 'Choose three sentences that start the same way. Ask them to rewrite each one so it begins with a different word, for example “Slowly,…”, “Behind the door,…” or “High above,…”.', before: 'I saw lanterns. I saw a snail. I saw butterflies.', after: 'Lanterns glowed on the wall. On a leaf, a snail left a silvery trail. Blue butterflies fluttered past.' } },
      { title: 'Ideas grouped together', text: 'Are ideas about the same part of the scene kept together, rather than jumping from one thing to another and back again?', look: 'Paragraphs are not needed yet. If sentences about the same thing, such as the door or the flowers, sit together, that is a yes.',
        area: { label: 'Ideas grouped together', title: 'Sort the sentences', activity: 'If their sentences jump about, write each one on a separate slip of paper, or number them together. Ask: “Which sentences are about the same thing?” Put those together, then read the new order aloud.', before: 'The door was open. There were roses. The door was old. There were ferns.', after: 'The door was open. The door was old. There were roses and ferns.', labels: ['Before (ideas jump about)', 'After (ideas grouped)'] } },
      { title: 'Sentences marked correctly', text: 'Are capital letters and full stops used correctly for most sentences? Are question marks, exclamation marks or commas in a list used where they fit?', look: 'Mostly correct capitals and full stops, with other punctuation used where it fits, is a yes.',
        area: { label: 'Sentences marked correctly', title: 'Read it aloud', activity: 'Ask your child to read their writing aloud to you. Wherever they stop or take a breath, check whether there is a full stop, question mark or comma. Add any that are missing together.', before: 'there were roses ivy ferns and foxgloves', after: 'There were roses, ivy, ferns and foxgloves.' } },
      { title: 'Spelling', text: 'Are most everyday words spelt correctly? If longer words are misspelt, is it clear which word they meant?', look: 'A few mistakes with longer or unusual words are fine. If common words are often misspelt, choose “a bit” or “not yet”.',
        area: { label: 'Spelling', title: 'Have a go', activity: 'Choose one misspelt word. Ask them to write two or three ways of spelling it, then circle the one that looks right. Check it together in a dictionary if you have one.', before: 'The buterfly landed on the flowr.', after: 'The butterfly landed on the flower.', labels: ['Have a go', 'Checked'] } },
      { title: 'Joined handwriting', text: 'Is the handwriting easy to read, with letters starting to join up?', look: 'Some joins are enough for a yes in Year 3. If your child told you the description and you wrote it down, skip this question and choose “a bit”.',
        area: { label: 'Joined handwriting', title: 'Join two letters', activity: 'Write the pairs “in”, “an” and “th”, joining the letters. Ask them to copy each pair three times, then find and circle any joins in their own writing.', before: 'Letters are neat but separate.', after: 'Letters are joined where the joins fit, and still easy to read.', labels: ['Before', 'After'] } },
    ],
    4: [
      { title: 'Setting and mood', text: 'Does the description build a picture of the place and how it feels, rather than listing what is there?', look: 'Details that work together to create a feeling, such as mystery or calm, count as a yes.',
        area: { label: 'Setting and mood', title: 'What does it feel like?', activity: 'Ask: “How would you feel standing there?” Then ask them to show that feeling without naming it, using a sound, a movement or a question. For example, instead of “I was scared”, they might write “My heart thumped.”', before: 'There is a garden. There is a door. There are flowers.', after: 'I held my breath. The old door stood ajar, and a golden glow spilled across the mossy steps.' } },
      { title: 'Longer describing phrases', text: 'Are there longer describing phrases that build up detail, such as “the old wooden door in the ivy-covered wall”?', look: 'One or two phrases that add more than one detail to a thing count as a yes.',
        area: { label: 'Longer describing phrases', title: 'Build the phrase', activity: 'Start with one thing, such as “the door”. Ask them to add a describing word (“the old door”), then another (“the old wooden door”), then where it is (“the old wooden door in the ivy-covered wall”).', before: 'The door was open.', after: 'The old wooden door in the ivy-covered wall was open.' } },
      { title: 'Openers that say where, when or how', text: 'Does at least one sentence start with where, when or how something happens, such as “Behind the ivy, …”, “At dusk, …” or “Slowly, …”?', look: 'One sentence that starts this way is a yes. If nearly every sentence starts with “I”, “The” or “There”, choose “not yet”.',
        area: { label: 'Openers that say where, when or how', title: 'Where, when, how?', activity: 'Ask them to start one sentence with where something is (“Behind the door,…”), one with when (“At dusk,…”) and one with how (“Slowly,…”).', before: 'I saw a door. I saw lanterns. I saw roses.', after: 'Behind the ivy, a wooden door stood open. At dusk, the lanterns glowed. Slowly, the roses began to drift in the breeze.' } },
      { title: 'Commas after an opening phrase', text: 'When a sentence starts with an opening phrase, is there a comma after it? For example: “Behind the door, a light glowed.”', look: 'If no sentence starts with an opening phrase, choose “not yet”. If some opening phrases have the comma and some do not, choose “a bit”.',
        area: { label: 'Commas after an opening phrase', title: 'Pause and comma', activity: 'Find a sentence that starts with an opening phrase, or use “Behind the door a light glowed”. Read it aloud and pause after the opening phrase. Ask: “Where could a comma go to show that pause?”', before: 'Behind the door a golden light glowed.', after: 'Behind the door, a golden light glowed.' } },
      { title: 'Linking sentences clearly', text: 'Do the sentences link together clearly, using words like “it”, “they” or “this”, or a different word for the same thing, rather than repeating the same word again and again?', look: 'For example, “the door… it…” or “the lanterns… the lights…”. Some linking like this is a yes.',
        area: { label: 'Linking sentences clearly', title: 'Don’t say it twice', activity: 'Find a word that is repeated in nearby sentences, such as “the door”. Ask them to swap one of them for “it”, or for another name such as “the old entrance”. Read it aloud to check it is still clear.', before: 'The door was old. The door was open. The door had light behind the door.', after: 'The door was old. It was open, and light shone behind it.' } },
      { title: 'Organised into sections', text: 'Are related ideas organised together, perhaps in paragraphs or clear sections, so the reader can follow the description?', look: 'A new paragraph, or a clear change of focus from one part of the scene to another, counts.',
        area: { label: 'Organised into sections', title: 'Where would a new paragraph start?', activity: 'Read their writing together and ask: “Where does the writing move to a different part of the scene?” Mark that place with a pencil line, and talk about starting a new paragraph there.', before: 'One long block about the door, the flowers, the lanterns and the birdbath.', after: 'Paragraph 1: the door and its light. Paragraph 2: the flowers and plants. Paragraph 3: the lanterns and the birdbath.', labels: ['Before', 'After'] } },
      { title: 'Punctuation', text: 'Is the punctuation mostly accurate, including capital letters, full stops, question marks and commas in lists?', look: 'Mostly accurate, and helping the reader, is a yes. Frequent missing full stops or commas is “a bit” or “not yet”.',
        area: { label: 'Punctuation', title: 'Punctuation check', activity: 'Ask your child to read their writing aloud. Wherever they pause or stop, check there is a comma or full stop, and add any that are missing together.', before: 'There were roses ivy ferns and foxgloves growing around the door', after: 'Roses, ivy, ferns and foxgloves grew around the door.' } },
      { title: 'Spelling and joined handwriting', text: 'Are most words spelt correctly, including longer words, and is the handwriting joined and easy to read?', look: 'A few slips are fine. If you would struggle to read parts of it, or many longer words are misspelt, choose “a bit” or “not yet”. If your child dictated the description, judge the spelling only if you can, otherwise choose “a bit”.',
        area: { label: 'Spelling and joined handwriting', title: 'Check and copy', activity: 'Choose one misspelt or hard-to-read word. Check the spelling together, then ask them to copy it three times in joined handwriting, keeping the letters the same size.', before: 'The buterfly flotered past the lanturns.', after: 'The butterfly fluttered past the lanterns.', labels: ['Before', 'After'] } },
    ],
    5: [
      { title: 'Atmosphere', text: 'Does the description create an atmosphere, such as mystery or calm, and keep it going across the writing?', look: 'Word choices, sounds and small actions that build one mood through the piece count as a yes.',
        area: { label: 'Atmosphere', title: 'Build the mood', activity: 'Choose a mood, such as mysterious or peaceful. Ask them to add two details that build it, such as a sound, the light or a small movement, without naming the mood.', before: 'The garden was nice and quiet.', after: 'Not a sound stirred in the garden, except the faint creak of the door as it swung in the breeze.' } },
      { title: 'Relative clauses', text: 'Did they use a relative clause, for example “the door, which was covered in ivy, …” or “the lanterns that glowed above the wall”?', look: 'A clause starting with “which”, “that”, “who”, “where” or “whose” that adds detail about something is a yes.',
        area: { label: 'Relative clauses', title: 'Add a “which” clause', activity: 'Choose one thing in their writing, such as the door. Ask: “What else can you tell me about it?” Help them add the detail with “which” or “that”, inside commas if it sits in the middle of the sentence.', before: 'The door was open. The door was covered in ivy.', after: 'The door, which was covered in ivy, was open.' } },
      { title: 'Possibility and wonder', text: 'Are there words that suggest possibility or wonder, such as “might”, “could”, “perhaps”, “seemed” or “maybe”?', look: 'One or two of these words, used to hint at what might be beyond the door or how something seemed, count as a yes.',
        area: { label: 'Possibility and wonder', title: 'What might be behind the door?', activity: 'Ask: “What might be behind the door?” Ask them to write two sentences using “might”, “could” or “perhaps”, for example “Perhaps someone was waiting inside.”', before: 'There is something behind the door.', after: 'Perhaps someone was waiting inside, and the golden light might be coming from a hidden room.' } },
      { title: 'Extra information in the sentence', text: 'Is extra information added inside a sentence and marked off with commas, brackets or dashes? For example: “The birdbath, cracked and mossy, stood by the steps.”', look: 'One example with the extra information marked off on both sides is a yes. Extra information added without punctuation is “a bit”.',
        area: { label: 'Extra information in the sentence', title: 'Add an aside', activity: 'Take a sentence such as “The birdbath stood by the steps.” Ask them to add an extra detail about the birdbath in the middle, and mark it off with a pair of commas, dashes or brackets.', before: 'The birdbath cracked and mossy stood by the steps.', after: 'The birdbath, cracked and mossy, stood by the steps.' } },
      { title: 'Linking words and phrases', text: 'Are ideas linked with words and phrases such as “nearby”, “further along”, “above”, “after that” or “this”, rather than mostly “and then”?', look: 'A few linking words or phrases that move the reader around the scene count as a yes.',
        area: { label: 'Linking words and phrases', title: 'Move the camera', activity: 'Imagine a camera moving around the scene. Ask them to link two sentences with a phrase that shows where the camera goes, such as “Nearby,…”, “Above the door,…” or “Further along the path,…”.', before: 'There was a door. There was a birdbath. There were lanterns.', after: 'The door stood ajar. Nearby, a mossy birdbath sat beside the steps. Above, two lanterns glowed.' } },
      { title: 'Short and long sentences', text: 'Is there a mix of short and long sentences, perhaps with a short one used for effect?', look: 'At least one short sentence that stands out, alongside longer ones, is a yes.',
        area: { label: 'Short and long sentences', title: 'Add a short one', activity: 'Ask them to find the most exciting or mysterious part of their description and write one very short sentence about it, of three words or fewer. Read the paragraph aloud together and notice how the short sentence makes you pause.', before: 'The door was open and there was a strange golden light coming from inside the garden and I wanted to know what was behind it.', after: 'The door was open, and a strange golden light spilled out from the garden beyond. What was behind it?' } },
      { title: 'Punctuation for clarity', text: 'Is the punctuation mostly accurate, including commas that make the meaning clear?', look: 'Mostly accurate punctuation, with commas used where they help the reader, is a yes.',
        area: { label: 'Punctuation for clarity', title: 'Does the comma change the meaning?', activity: 'Write “Slowly the door opened” and “As I stepped forward the light grew brighter”. Ask where a comma would help, then find one place in their own writing where a comma would make the meaning clearer.', before: 'As I stepped forward the light grew brighter.', after: 'As I stepped forward, the light grew brighter.' } },
      { title: 'Spelling and fluent handwriting', text: 'Are most words spelt correctly, including longer or more unusual words, and is the handwriting joined and easy to read?', look: 'A few slips are fine. Several misspelt longer words, or handwriting that is hard to read, is “a bit” or “not yet”.',
        area: { label: 'Spelling and fluent handwriting', title: 'Dictionary detective', activity: 'Choose one ambitious word they tried to spell. Ask them to check it in a dictionary, noticing the first three letters, then use the word again in a new sentence.', before: 'The light shimmerd like a mistery.', after: 'The light shimmered like a mystery.', labels: ['Before', 'After'] } },
    ],
    6: [
      { title: 'Drawing the reader in', text: 'Does the writing draw the reader in and show awareness of the reader, for example with a question, a sense of mystery, or a description that makes the reader feel they are there?', look: 'A clear atmosphere, held across the piece and shaped for the reader, is a yes.',
        area: { label: 'Drawing the reader in', title: 'Write for the reader', activity: 'Ask: “What do you want the reader to feel?” Then ask them to rewrite their opening two sentences to create that feeling, perhaps with a question or a hint of mystery.', before: 'This is a picture of a garden with a door.', after: 'Have you ever found a door that seemed to be waiting for you? This one stood ajar, and a thin gold glow slipped out.' } },
      { title: 'Precise, well-chosen vocabulary', text: 'Is the vocabulary precise and suited to a written description, rather than everyday spoken phrases such as “nice”, “a lot” or “got”?', look: 'Precise, well-chosen words in several places, including verbs that show how something moves, count as a yes.',
        area: { label: 'Precise, well-chosen vocabulary', title: 'Upgrade the vocabulary', activity: 'Find two everyday words or phrases in their writing, such as “nice”, “got” or “a lot”. Together, use a thesaurus or your own ideas to find more precise choices, and let them choose the best fit.', before: 'There were a lot of nice flowers and I got closer to the door.', after: 'Countless flowers bloomed around the entrance, and I edged closer to the door.' } },
      { title: 'Sentences packed with detail', text: 'Are details built into sentences using relative clauses or longer describing phrases, such as “the lantern, which hung above the door, …”?', look: 'Sentences that carry several details smoothly, rather than lots of short “There is…” sentences, count as a yes.',
        area: { label: 'Sentences packed with detail', title: 'Combine and expand', activity: 'Take two or three short sentences about the same thing. Ask them to combine them into one sentence, adding detail with a describing phrase or a “which” clause.', before: 'There was a lantern. It was above the door. It was glowing.', after: 'The lantern, which hung above the door, cast a warm golden glow over the mossy steps.' } },
      { title: 'The passive voice', text: 'Is the passive used to change the focus of a sentence? For example: “The door was hidden by ivy” instead of “Ivy hid the door.”', look: 'One passive sentence used on purpose is a yes. If the writing only describes things in the usual “I saw” way, choose “not yet”.',
        area: { label: 'The passive voice', title: 'Change the focus', activity: 'Write “Ivy covered the door.” Ask them to start with “The door” instead, to make “The door was covered in ivy.” Talk about how the focus moves to the door. Then try it with the lanterns.', before: 'Ivy covered the door.', after: 'The door was covered in ivy.' } },
      { title: 'Cohesion across the piece', text: 'Are ideas linked smoothly across the writing, using pronouns, synonyms, or phrases such as “nearby”, “beyond” or “in the distance”?', look: 'Links that guide the reader from one part of the scene to another, without repetition, count as a yes.',
        area: { label: 'Cohesion across the piece', title: 'Guide the reader', activity: 'Ask them to add a linking phrase that moves the reader’s eye, such as “Beyond the doorway,…”, “In the distance,…” or “All around,…”. Check that pronouns such as “it” clearly point back to something.', before: 'The door was open. The garden had flowers. The garden had a path.', after: 'The door was open. Beyond it, a winding path led through the garden, and all around, flowers spilled over the stones.' } },
      { title: 'Consistent tense', text: 'Is the tense consistent and correct throughout, whether past or present?', look: 'One slip is “a bit”. If the tense changes back and forth, choose “not yet”.',
        area: { label: 'Consistent tense', title: 'Tense patrol', activity: 'Choose past or present together. Ask them to underline every action word and check it matches. Change any that do not, and read the piece aloud to check it flows.', before: 'The door creaked open and I see a golden light.', after: 'The door creaked open and I saw a golden light.' } },
      { title: 'Punctuation, including dashes, colons or semi-colons', text: 'Is the full range of punctuation accurate, including commas? Is there a dash, colon or semi-colon used well? For example: “The door was open; golden light spilled out.”', look: 'Accurate punctuation throughout is needed for a yes. A well-used dash, colon or semi-colon shows real control, but accurate commas and full stops matter most.',
        area: { label: 'Punctuation, including dashes, colons or semi-colons', title: 'Two sentences, one link', activity: 'Take two short sentences that are closely linked, such as “The door was open” and “Golden light spilled out”. Show how a semi-colon or dash can join them, and ask them to try it with another pair.', before: 'The door was open. Golden light spilled out.', after: 'The door was open; golden light spilled out.' } },
      { title: 'Organisation and presentation', text: 'Is the description organised so the reader can follow it, perhaps in paragraphs, and is it presented neatly in legible joined handwriting?', look: 'A clear order, such as moving from the door to the garden around it, and neat handwriting, count as a yes.',
        area: { label: 'Organisation and presentation', title: 'Plan the route', activity: 'Before they write again, ask them to plan a route through the picture in three steps, such as “the door”, “the flowers”, “the lanterns and birdbath”. Each step can become a paragraph.', before: 'Ideas in the order they were noticed, in one block.', after: 'Paragraph 1: the door. Paragraph 2: the flowers and plants. Paragraph 3: the lanterns, butterfly and birdbath.', labels: ['Before', 'After'] } },
    ],
  };

  function questionsFor(year) {
    return (QUESTIONS[year] || QUESTIONS[4]).map(function (q) {
      return { key: q.title, title: q.title, text: q.text, look: q.look, area: q.area };
    });
  }

  /* Stretch ideas for each year, used when fewer than two answers are below “yes” (for example a perfect score). */
  var STRETCH = {
    2: [
      { label: 'Describing words (stretch)', title: 'Describe three things', activity: 'Pick three things in the picture. Ask them to add a describing word to each, then use one in a new sentence.', before: 'There is a door.', after: 'There is a tall, old door.' },
      { label: 'Senses beyond sight (stretch)', title: 'Close your eyes and listen', activity: 'Ask: “If you were standing there, what would you hear or smell?” Ask them to add one of those senses to their description.', before: 'There is a door in the wall.', after: 'There is a door in the wall, and I can hear birds.' },
    ],
    3: [
      { label: 'Drawing the reader in (stretch)', title: 'Make me feel it', activity: 'Ask: “How would you feel standing there?” Then ask them to show that feeling without naming it, using a sound, a movement or a question.', before: 'There is a garden. There is a door.', after: 'I held my breath. The old door stood ajar, and a golden glow spilled across the steps.' },
      { label: 'Comparisons (stretch)', title: 'Like a…?', activity: 'Point to the light from the door and ask: “What is it like?” Help them turn their idea into a sentence with “like” or “as … as”.', before: 'The light from the door was yellow.', after: 'Golden light spilled from the door like warm honey.' },
    ],
    4: [
      { label: 'Drawing the reader in (stretch)', title: 'Change the mood', activity: 'Ask them to rewrite their opening two sentences so the scene feels mysterious, then again so it feels peaceful. Talk about which words changed the mood.', before: 'The door stood ajar, and a thin gold glow slipped out, as if the garden were keeping a secret.', after: 'The door stood ajar, and soft golden light warmed the mossy steps.', labels: ['Mysterious', 'Peaceful'] },
      { label: 'Comparisons (stretch)', title: 'Fresh comparisons', activity: 'Ask them to compare the ivy, the light or the flowers to something unexpected, then choose the comparison that best fits the mood.', before: 'The ivy grew over the wall.', after: 'The ivy clung to the wall like a green curtain.' },
    ],
    5: [
      { label: 'Short and long sentences (stretch)', title: 'Three lengths', activity: 'Ask them to write about one part of the picture three times: in a sentence of three words or fewer, in a medium sentence, and in a long sentence. Choose the one that works best, and say why.', before: 'The door was open.', after: 'The old wooden door, half hidden by ivy, stood open, and warm golden light spilled across the mossy steps as though the garden were waiting.', labels: ['Short', 'Long'] },
      { label: 'Drawing the reader in (stretch)', title: 'Change the mood', activity: 'Ask them to rewrite their opening two sentences so the scene feels mysterious, then again so it feels peaceful. Talk about which words changed the mood.', before: 'The door stood ajar, and a thin gold glow slipped out, as if the garden were keeping a secret.', after: 'The door stood ajar, and soft golden light warmed the mossy steps.', labels: ['Mysterious', 'Peaceful'] },
    ],
    6: [
      { label: 'Drawing the reader in (stretch)', title: 'Change the mood', activity: 'Ask them to rewrite their opening two sentences so the scene feels mysterious, then again so it feels peaceful. Talk about which words changed the mood.', before: 'The door stood ajar, and a thin gold glow slipped out, as if the garden were keeping a secret.', after: 'The door stood ajar, and soft golden light warmed the mossy steps.', labels: ['Mysterious', 'Peaceful'] },
      { label: 'Punctuation for effect (stretch)', title: 'Colon for a reveal', activity: 'Ask them to write a sentence that builds up to something, then reveal it after a colon, for example “One thing caught my eye: a thin line of golden light.”', before: 'One thing caught my eye. It was a thin line of golden light.', after: 'One thing caught my eye: a thin line of golden light.' },
    ],
  };

  var BANDS = {
    strong: { label: 'Strong foundations', cardTag: 'To stretch',
      html: '<p>Your child’s description shows a lot of good writing habits already. They are noticing details, choosing words with care and thinking about the reader.</p>' +
            '<p><strong>Keep them growing.</strong> Even confident writers have one or two areas where a small change makes a big difference. Your two areas to stretch are below. Praise what they did well first, then try one upgrade together, as a game rather than a correction.</p>' },
    gaps: { label: 'A few gaps to work on', cardTag: 'Focus',
      html: '<p>Your child’s description has some real strengths, and a few areas where a little practice would help their writing catch up with their ideas. That is very common, and it is easy to work on at home in short bursts.</p>' +
            '<p><strong>Your two focus areas</strong> are below, with a five-minute activity for each. Pick one to try this week. There is no need to do everything at once.</p>' },
    closer: { label: 'Worth a closer look', cardTag: 'Focus',
      html: '<p>Your child’s description suggests that writing may feel like hard work for them at the moment. Many children have plenty to say but find it difficult to get their ideas onto the page, and that can change with the right support and plenty of encouragement.</p>' +
            '<p><strong>Start small.</strong> Your two areas to begin with are below. Choose one, keep it to five minutes, and praise every effort. If writing feels like a battle, try doing it together, or let them tell you the description while you write it down.</p>' +
            '<p>If your child wrote only a sentence or two, it may be that getting ideas down on paper is the hard part today, rather than the ideas themselves. Trying again on another day can give a fairer picture. This check is only a snapshot of one piece of writing on one day. It cannot tell you everything, but it can help you decide what to try first.</p>' }
  };

  /* ------------------------------------------------------------------ */
  /* SCORING                                                             */
  /* ------------------------------------------------------------------ */
  /* Yes = 2, a bit = 1, not yet = 0. Eight questions, so 0 to 16.
     12-16 strong foundations, 6-11 a few gaps to work on, 0-5 worth a closer look.
     The two lowest-scoring questions are the focus areas; ties go to the earlier question.
     If fewer than two answers are below “yes”, the remaining slots are filled with stretch ideas. */
  function bandFor(total) { return total >= 12 ? 'strong' : (total >= 6 ? 'gaps' : 'closer'); }

  function compute(year, answers) {
    var qs = questionsFor(year);
    var total = 0;
    var rows = qs.map(function (q, i) { total += answers[i]; return { i: i, key: q.key, score: answers[i] }; });
    rows.sort(function (a, b) { return a.score - b.score || a.i - b.i; });
    var focus = [];
    var used = {};
    rows.forEach(function (r) {
      if (focus.length < 2 && r.score < 2) { focus.push({ area: qs[r.i].area, stretch: false }); used[r.i] = true; }
    });
    (STRETCH[year] || STRETCH[4]).forEach(function (st) {
      if (focus.length < 2) { focus.push({ area: st, stretch: true }); }
    });
    return { total: total, band: bandFor(total), focus: focus };
  }

  /* ------------------------------------------------------------------ */
  /* STATE AND DOM HELPERS                                               */
  /* ------------------------------------------------------------------ */
  var $ = function (id) { return document.getElementById(id); };
  var state = { year: null, answers: [], screen: 'intro', q: 0, result: null, submitted: false, advancing: false };
  var screens = { intro: $('wc-intro'), year: $('wc-year'), question: $('wc-question'), result: $('wc-result') };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function showScreen(name, q, opts) {
    opts = opts || {};
    state.screen = name; state.q = q || 0;
    Object.keys(screens).forEach(function (k) { screens[k].hidden = (k !== name); });
    document.body.classList.toggle('wc-active', name !== 'intro');
    if (name === 'question') { renderQuestion(); }
    if (name === 'result') { renderResult(); }
    if (name === 'year') {
      Array.prototype.forEach.call(document.querySelectorAll('.wc-year'), function (b) {
        b.classList.toggle('is-on', Number(b.dataset.year) === state.year);
      });
    }
    if (!opts.noHistory) {
      try { history.pushState({ wc: 1, screen: name, q: state.q }, ''); } catch (e) { /* ignore */ }
    }
    if (!opts.noScroll) { scrollToCard(); }
    var heading = screens[name].querySelector('h2');
    if (heading && !opts.noFocus) { try { heading.focus({ preventScroll: true }); } catch (e) { heading.focus(); } }
  }

  function scrollToCard() {
    var card = $('wc-card');
    var top = card.getBoundingClientRect().top + window.pageYOffset - 8;
    window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
  }

  /* ------------------------------------------------------------------ */
  /* TIMER (optional)                                                    */
  /* ------------------------------------------------------------------ */
  var TOTAL_MS = 10 * 60 * 1000;
  var timer = { remaining: TOTAL_MS, end: 0, id: null, running: false, lock: null };
  var elTime = $('wc-time'), elStart = $('wc-timer-start'), elReset = $('wc-timer-reset'),
      elNote = $('wc-timer-note'), elBox = $('wc-timer');

  function fmt(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    var m = Math.floor(s / 60), r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }
  function releaseLock() { if (timer.lock && timer.lock.release) { timer.lock.release().catch(function () {}); } timer.lock = null; }
  function tick() {
    var left = timer.end - Date.now();
    if (left <= 0) { finishTimer(); return; }
    elTime.textContent = fmt(left);
  }
  function startTimer() {
    timer.end = Date.now() + timer.remaining;
    timer.running = true;
    timer.id = setInterval(tick, 250);
    elStart.textContent = 'Pause the timer';
    elReset.hidden = false;
    elNote.textContent = 'Let them write. You can stay nearby, but please don’t correct anything yet.';
    elBox.classList.remove('done');
    tick();
    try { if (navigator.wakeLock) { navigator.wakeLock.request('screen').then(function (l) { timer.lock = l; }).catch(function () {}); } } catch (e) { /* ignore */ }
  }
  function pauseTimer() {
    timer.remaining = Math.max(0, timer.end - Date.now());
    clearInterval(timer.id); timer.running = false; releaseLock();
    elStart.textContent = 'Carry on';
    elNote.textContent = 'Paused.';
  }
  function resetTimer() {
    clearInterval(timer.id); timer.running = false; timer.remaining = TOTAL_MS; releaseLock();
    elTime.textContent = fmt(TOTAL_MS);
    elStart.textContent = 'Start a 10-minute timer';
    elReset.hidden = true;
    elBox.classList.remove('done');
    elNote.textContent = 'Optional. Your phone’s own timer works just as well.';
  }
  function finishTimer() {
    clearInterval(timer.id); timer.running = false; timer.remaining = 0; releaseLock();
    elTime.textContent = '0:00';
    elBox.classList.add('done');
    elStart.textContent = 'Start again';
    timer.remaining = TOTAL_MS;
    elNote.textContent = 'Time is up. Your child can finish their sentence, then you can read it together.';
    try { if (navigator.vibrate) { navigator.vibrate([200, 100, 200]); } } catch (e) { /* ignore */ }
  }
  elStart.addEventListener('click', function () {
    if (timer.running) { pauseTimer(); }
    else { if (elBox.classList.contains('done')) { elTime.textContent = fmt(TOTAL_MS); } startTimer(); }
  });
  elReset.addEventListener('click', resetTimer);

  /* ------------------------------------------------------------------ */
  /* FLOW                                                                */
  /* ------------------------------------------------------------------ */
  $('wc-finished').addEventListener('click', function () {
    if (timer.running) { pauseTimer(); }
    showScreen('year');
  });

  Array.prototype.forEach.call(document.querySelectorAll('.wc-year'), function (b) {
    b.addEventListener('click', function () {
      var y = Number(b.dataset.year);
      if (state.year !== y) { state.answers = []; }   /* different year, different wording: start the answers again */
      state.year = y;
      showScreen('question', 0);
    });
  });

  /* Every "Back" link is the browser's own back step, so the Back link, the phone's back button and the history agree. */
  function stepBack(fallback) {
    if (window.history.length > 1 && window.history.state && window.history.state.wc) { history.back(); }
    else { fallback(); }
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-back="intro"]'), function (b) {
    b.addEventListener('click', function () { stepBack(function () { showScreen('intro'); }); });
  });

  function renderQuestion() {
    var i = state.q, qs = questionsFor(state.year), q = qs[i];
    $('wc-progress-label').textContent = 'Question ' + (i + 1) + ' of 8';
    $('wc-progress').setAttribute('aria-valuenow', String(i + 1));
    $('wc-progress-bar').style.width = ((i + 1) / 8 * 100) + '%';
    $('wc-q-prompt').textContent = i === 0 ? 'Read your child’s writing once, all the way through. Then:' : 'Year ' + state.year + ' writing';
    $('wc-q-title').textContent = (i + 1) + '. ' + q.title;
    $('wc-q-text').textContent = q.text;
    $('wc-q-look').innerHTML = '<b>What to look for in Year ' + state.year + ':</b> ';
    $('wc-q-look').appendChild(document.createTextNode(q.look));
    $('wc-q-hint').hidden = (i !== 0);
    Array.prototype.forEach.call(document.querySelectorAll('.wc-answer'), function (b) {
      var on = state.answers[i] !== undefined && Number(b.dataset.score) === state.answers[i];
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    state.advancing = false;
  }

  Array.prototype.forEach.call(document.querySelectorAll('.wc-answer'), function (b) {
    b.addEventListener('click', function () {
      if (state.advancing) { return; }
      state.advancing = true;
      var i = state.q;
      state.answers[i] = Number(b.dataset.score);
      Array.prototype.forEach.call(document.querySelectorAll('.wc-answer'), function (x) {
        var on = (x === b); x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      setTimeout(function () {
        if (i < 7) { showScreen('question', i + 1); }
        else { state.result = compute(state.year, state.answers); showScreen('result'); }
      }, reduceMotion ? 60 : 260);
    });
  });

  $('wc-q-back').addEventListener('click', function () {
    stepBack(function () { if (state.q === 0) { showScreen('year'); } else { showScreen('question', state.q - 1); } });
  });
  $('wc-result-back').addEventListener('click', function () {
    stepBack(function () { showScreen('question', 7); });
  });

  /* ------------------------------------------------------------------ */
  /* TUITION QUESTION, OPTIONAL CONTACT FORM AND BREVO SUBMISSION         */
  /* ------------------------------------------------------------------ */
  var form = $('wc-form'), errBox = $('wc-error'), submitBtn = $('wc-submit');

  function showError(msg) { errBox.textContent = msg; errBox.hidden = false; }
  function clearError() { errBox.hidden = true; errBox.textContent = ''; }
  function focusEl(el) { if (!el) { return; } try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }
  function scrollInto(el) {
    if (!el) { return; }
    var top = el.getBoundingClientRect().top + window.pageYOffset - 12;
    window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'instant' : 'smooth' });
  }

  function resetInterest() {
    $('wc-yes-panel').hidden = true;
    $('wc-no-panel').hidden = true;
    $('wc-interest-yes').setAttribute('aria-expanded', 'false');
    $('wc-interest-no').setAttribute('aria-expanded', 'false');
    $('wc-form-wrap').hidden = true;
    $('wc-optional-toggle').setAttribute('aria-expanded', 'false');
    $('wc-form-thanks').hidden = true;
    form.hidden = false;
    form.reset();
    if ($('SOURCE')) { $('SOURCE').value = writingCheckSource(); }
    clearError();
  }

  $('wc-interest-yes').addEventListener('click', function () {
    $('wc-no-panel').hidden = true;
    $('wc-interest-no').setAttribute('aria-expanded', 'false');
    $('wc-yes-panel').hidden = false;
    this.setAttribute('aria-expanded', 'true');
    scrollInto($('wc-yes-panel'));
    focusEl($('wc-yes-panel').querySelector('h2'));
  });

  $('wc-interest-no').addEventListener('click', function () {
    $('wc-yes-panel').hidden = true;
    $('wc-interest-yes').setAttribute('aria-expanded', 'false');
    $('wc-no-panel').hidden = false;
    this.setAttribute('aria-expanded', 'true');
    scrollInto($('wc-no-panel'));
    focusEl($('wc-no-panel').querySelector('strong'));
  });

  $('wc-optional-toggle').addEventListener('click', function () {
    var wrap = $('wc-form-wrap');
    wrap.hidden = !wrap.hidden;
    this.setAttribute('aria-expanded', wrap.hidden ? 'false' : 'true');
    if (!wrap.hidden) { focusEl($('FIRSTNAME')); }
  });

  /* Clean a UTM value: trim, collapse spaces, drop control characters, and cap length. */
  function cleanUtm(value) {
    if (value == null) { return ''; }
    return String(value)
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 80);
  }

  /* SOURCE stays 'writing-check' unless the URL has utm_source or utm_campaign.
     When either is present, keep the writing-check prefix so Brevo can tell this list apart:
     writing-check | <utm_source or direct>/<utm_campaign or none> */
  function writingCheckSource() {
    var fallback = 'writing-check';
    try {
      var params = new URLSearchParams(window.location.search);
      var source = cleanUtm(params.get('utm_source'));
      var campaign = cleanUtm(params.get('utm_campaign'));
      if (!source && !campaign) { return fallback; }
      var tagged = (fallback + ' | ' + (source || 'direct') + '/' + (campaign || 'none')).trim();
      if (tagged.length > 200) { tagged = tagged.slice(0, 200).trim(); }
      return tagged || fallback;
    } catch (e) {
      return fallback;
    }
  }

  function fillHidden() {
    var r = state.result;
    $('YEAR_GROUP').value = 'Year ' + state.year;
    $('WC_SCORE').value = String(r.total);
    $('WC_BAND').value = BANDS[r.band].label;
    $('WC_FOCUS1').value = r.focus[0].area.label;
    $('WC_FOCUS2').value = r.focus[1].area.label;
    $('SOURCE').value = writingCheckSource();
    $('TUITION_INTEREST').value = 'yes';
  }

  function showThanks(draftMode) {
    state.submitted = true;
    form.hidden = true;
    $('wc-optional-toggle').hidden = true;
    $('wc-form-thanks').hidden = false;
    if (draftMode) {
      /* DRAFT / local preview only: say plainly that nothing was sent. */
      $('wc-form-thanks-title').textContent = 'Draft preview: nothing was sent.';
      $('wc-form-thanks-doi').textContent = 'The contact form is not connected to Brevo yet. Once it is, a thank-you will appear here.';
    }
    scrollInto($('wc-form-thanks'));
    focusEl($('wc-form-thanks-title'));
  }

  ['FIRSTNAME', 'EMAIL', 'OPT_IN'].forEach(function (id) {
    $(id).addEventListener('input', clearError);
    $(id).addEventListener('change', clearError);
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearError();
    var name = $('FIRSTNAME').value.trim(), email = $('EMAIL').value.trim();
    if (!name) { showError('Please add your first name.'); $('FIRSTNAME').focus(); return; }
    if (!email || !$('EMAIL').checkValidity()) { showError('Please check your email address.'); $('EMAIL').focus(); return; }
    if (!$('OPT_IN').checked) { showError('Please tick the box so I know you are happy for me to contact you.'); $('OPT_IN').focus(); return; }
    if (!state.result) { showScreen('year'); return; }
    fillHidden();

    var action = WC_CONFIG.formAction;
    if (!action) {
      if (WC_CONFIG.liveHosts.indexOf(location.hostname) > -1) {
        showError('Sorry, this form is not quite ready yet, so I have not sent anything. You can book a free reading assessment above, or email hello@luminastudio.uk.');
        return;
      }
      if (window.console) { console.info('[writing-check] DRAFT MODE: no Brevo form set, nothing sent. Fields would be:', {
        FIRSTNAME: name, EMAIL: email, YEAR_GROUP: $('YEAR_GROUP').value, WC_SCORE: $('WC_SCORE').value, WC_BAND: $('WC_BAND').value,
        WC_FOCUS1: $('WC_FOCUS1').value, WC_FOCUS2: $('WC_FOCUS2').value, SOURCE: $('SOURCE').value, TUITION_INTEREST: $('TUITION_INTEREST').value }); }
      showThanks(true); return;
    }

    submitBtn.disabled = true; submitBtn.textContent = 'Sending…';
    var url = action + (action.indexOf('?') > -1 ? '&' : '?') + 'isAjax=1';
    fetch(url, { method: 'POST', body: new FormData(form) })
      .then(function (res) {
        return res.text().then(function (txt) {
          var json = null; try { json = JSON.parse(txt); } catch (err) { json = null; }
          var failed = !res.ok || (json && (json.success === false || json.errors));
          if (failed) {
            var msg = json && typeof json.message === 'string' && json.message ? json.message : '';
            throw new Error(msg || 'send-failed');
          }
        });
      })
      .then(function () { showThanks(false); })
      .catch(function (err) {
        var detail = err && err.message && err.message !== 'send-failed' && err.message !== 'Failed to fetch' ? ' (' + err.message + ')' : '';
        showError('Sorry, that did not go through. Please check your email address and try again' + detail + '. If it keeps happening, email hello@luminastudio.uk.');
      })
      .then(function () { submitBtn.disabled = false; submitBtn.textContent = 'Yes, please get in touch'; });
  });

  /* ------------------------------------------------------------------ */
  /* RESULT                                                              */
  /* ------------------------------------------------------------------ */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function renderResult() {
    var r = state.result, band = BANDS[r.band];
    $('wc-band').textContent = band.label;
    $('wc-score').textContent = 'Year ' + state.year + ' · ' + r.total + ' out of 16';
    $('wc-band-text').innerHTML = band.html;
    var html = '';
    r.focus.forEach(function (f, i) {
      var a = f.area;
      var tag = f.stretch ? 'Stretch idea' : (r.band === 'strong' ? 'To stretch' : 'Focus ' + (i + 1));
      var lb = a.labels || ['Before', 'After'];
      html += '<article class="wc-focus-card">' +
        '<span class="wc-tag">' + esc(tag) + '</span>' +
        '<h3>' + esc(a.label) + '</h3>' +
        '<p class="wc-act-label">Five-minute upgrade: ' + esc(a.title) + '</p>' +
        '<p>' + esc(a.activity) + '</p>' +
        '<div class="wc-ba"><div class="b"><small>' + esc(lb[0]) + '</small>' + esc(a.before) + '</div>' +
        '<div class="a"><small>' + esc(lb[1]) + '</small>' + esc(a.after) + '</div></div>' +
        '</article>';
    });
    $('wc-focus').innerHTML = html;
  }

  $('wc-restart').addEventListener('click', function () {
    state.year = null; state.answers = []; state.result = null; state.submitted = false;
    resetInterest();
    $('wc-optional-toggle').hidden = false;
    showScreen('intro');
  });

  /* ------------------------------------------------------------------ */
  /* BROWSER BACK BUTTON (important on phones)                           */
  /* ------------------------------------------------------------------ */
  try { history.replaceState({ wc: 1, screen: 'intro', q: 0 }, ''); } catch (e) { /* ignore */ }
  window.addEventListener('popstate', function (ev) {
    var s = ev.state;
    if (!s || !s.wc) { showScreen('intro', 0, { noHistory: true }); return; }
    if (s.screen === 'question' && !state.year) { showScreen('year', 0, { noHistory: true }); return; }
    if (s.screen === 'result' && !state.result) { showScreen('intro', 0, { noHistory: true }); return; }
    showScreen(s.screen, s.q, { noHistory: true });
  });

  /* Initial state */
  elTime.textContent = fmt(TOTAL_MS);
  if ($('SOURCE')) { $('SOURCE').value = writingCheckSource(); }
  showScreen('intro', 0, { noHistory: true, noScroll: true, noFocus: true });
})();
