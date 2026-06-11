// EIGO QUEST 速読トレーニング用 長文データ
// GMARCH入試で出やすい論説文スタイル。wc:語数 qs:設問（q:問題 c:選択肢 a:正解index e:解説）
const READINGS = [
{
title:"Why Sleep Makes You Smarter",
level:"標準",
wc:158,
text:"Many students believe that staying up late to study is the best way to prepare for a test. However, science tells a different story. While you sleep, your brain is surprisingly busy. It reviews the information you learned during the day and moves important memories from short-term storage to long-term storage. This process, called memory consolidation, is essential for learning.\n\nIn one famous experiment, two groups of students memorized a list of words. The first group slept for eight hours afterward, while the second group stayed awake. When tested the next day, the group that slept remembered far more words. Researchers concluded that sleep does not simply rest the brain; it actively strengthens what we learn.\n\nThis means that sacrificing sleep to study more can actually hurt your performance. If you want to remember what you studied, the smartest strategy may be simple: close your textbook a little earlier, and let your sleeping brain do the rest of the work.",
qs:[
{q:"According to the passage, what happens during memory consolidation?",c:["The brain deletes unnecessary memories.","Important memories move to long-term storage.","The brain stops working completely.","Short-term memories disappear forever."],a:1,e:"第1段落後半: moves important memories from short-term storage to long-term storage（重要な記憶を長期記憶へ移す）。"},
{q:"In the experiment, why did the first group perform better?",c:["They studied longer than the other group.","They memorized easier words.","They slept after memorizing the words.","They took the test earlier."],a:2,e:"第2段落: 8時間眠ったグループの方が多くの単語を覚えていた。睡眠が記憶を強化した。"},
{q:"What is the main message of the passage?",c:["Students should study late at night.","Tests should be held in the morning.","Sleeping less always improves scores.","Enough sleep helps you learn better."],a:3,e:"全体の主旨: 睡眠を削って勉強するより、しっかり眠る方が学習効果が高い。"}
]},
{
title:"The Hidden Cost of Convenience",
level:"標準",
wc:171,
text:"Plastic has made modern life incredibly convenient. It is cheap, light, and strong, which is why it is used for everything from water bottles to smartphone cases. However, this convenience comes at a price that we are only beginning to understand.\n\nEvery year, millions of tons of plastic waste flow into the ocean. Unlike paper or wood, plastic does not break down naturally for hundreds of years. Instead, it slowly breaks into tiny pieces called microplastics, which are now found everywhere — in the deepest parts of the sea, in Arctic ice, and even in the fish we eat.\n\nSome countries have responded by banning plastic bags or charging customers for them. Japan introduced a charge for plastic shopping bags in 2020, and many people now carry reusable bags. Critics say such steps are too small to solve the problem. Yet supporters argue that small changes in daily habits can shift the way people think, and that this change in attitude is the first step toward a larger solution.",
qs:[
{q:"Why is plastic used so widely?",c:["It is expensive but beautiful.","It is cheap, light, and strong.","It breaks down quickly.","It is easy to recycle."],a:1,e:"第1段落: cheap, light, and strong だから幅広く使われている。"},
{q:"What are microplastics?",c:["Tiny pieces of broken-down plastic.","A new eco-friendly material.","Plastic bags used in Japan.","Chemicals that clean the ocean."],a:0,e:"第2段落: plastic breaks into tiny pieces called microplastics（細かく砕けたプラスチック片）。"},
{q:"What do supporters of plastic bag charges believe?",c:["The charges will solve everything immediately.","Small habit changes can change people's attitudes.","Plastic should be banned completely.","Reusable bags are bad for the environment."],a:1,e:"最終段落: small changes in daily habits can shift the way people think — 小さな習慣の変化が意識を変える第一歩。"}
]},
{
title:"Why We Forget — and How to Fight It",
level:"標準",
wc:163,
text:"In the 1880s, a German psychologist named Hermann Ebbinghaus made a discovery that every student should know. He memorized lists of meaningless syllables and tested himself over time. The results were shocking: within one day, he had forgotten about 70 percent of what he had learned. His famous \"forgetting curve\" shows that memory drops sharply at first, then more slowly.\n\nThe good news is that Ebbinghaus also found the cure. Each time he reviewed the material, the forgetting curve became flatter. In other words, the more often you review something, the longer it stays in your memory. The timing also matters. Reviewing just before you forget — for example, one day later, then three days later, then a week later — is far more effective than reviewing ten times in a single evening.\n\nThis technique, known as spaced repetition, is now used by language learners around the world. Modern study apps calculate the best moment for each review, so your effort is never wasted.",
qs:[
{q:"What did Ebbinghaus discover about memory?",c:["People never forget what they memorize.","Most forgetting happens soon after learning.","Memory improves automatically over time.","Meaningless syllables are easy to remember."],a:1,e:"第1段落: 1日で約70%を忘れ、記憶は最初に急激に落ちる（忘却曲線）。"},
{q:"According to the passage, what is the best way to review?",c:["Review many times in one evening.","Review only once, right after learning.","Review at increasing intervals over days.","Review just before the test only."],a:2,e:"第2段落: 1日後・3日後・1週間後と間隔を空けた復習が、一晩で10回繰り返すより効果的。"},
{q:"What do modern study apps do, according to the passage?",c:["They memorize information for you.","They calculate the best timing for review.","They make the forgetting curve steeper.","They replace the need for review."],a:1,e:"最終段落: apps calculate the best moment for each review（最適な復習タイミングを計算する）。"}
]},
{
title:"The Power of a Foreign Language",
level:"やや難",
wc:182,
text:"What actually happens in your brain when you learn a foreign language? Recent research suggests that the benefits go far beyond being able to order food abroad or enjoy foreign movies without subtitles.\n\nStudies of bilingual people — those who speak two languages — show that constantly switching between languages works like a gym for the brain. Bilinguals tend to perform better on tasks that require attention and self-control, because their brains are trained to choose one language while ignoring the other. Some studies even suggest that speaking a second language may delay the symptoms of dementia by several years.\n\nLearning a language also changes how we see the world. For example, some languages have many words for concepts that English expresses with just one. Japanese speakers distinguish between giving to someone of higher status and giving to a friend, while English simply uses \"give.\" When you learn such differences, you are not just memorizing vocabulary; you are learning a new way of thinking.\n\nIn this sense, every new language is not a school subject but a second pair of eyes.",
qs:[
{q:"Why do bilinguals perform well on attention tasks?",c:["They study harder than others.","Their brains practice choosing between languages.","They watch movies without subtitles.","They have naturally better memory."],a:1,e:"第2段落: 一方の言語を選び他方を無視する訓練が、注意力・自制心を鍛える。"},
{q:"What possible health benefit of bilingualism is mentioned?",c:["It may delay symptoms of dementia.","It cures brain diseases.","It improves eyesight.","It prevents all memory loss."],a:0,e:"第2段落最終文: may delay the symptoms of dementia by several years。"},
{q:"What does the phrase \"a second pair of eyes\" suggest?",c:["Languages improve your vision.","You need glasses to study languages.","A new language gives you a new way of seeing the world.","Two languages are twice as difficult."],a:2,e:"第3段落の内容（言語は新しい考え方を与える）を受けた比喩表現。"}
]},
{
title:"Is Social Media Making Us Lonely?",
level:"やや難",
wc:175,
text:"Social media promises connection. With a single tap, we can talk to friends, share photos, and follow the lives of people around the world. Yet a growing body of research points to a strange paradox: the more time young people spend on social media, the lonelier many of them feel.\n\nOne explanation is the difference between active and passive use. Chatting with friends or commenting on posts — active use — can strengthen relationships. However, most of our time online is spent scrolling silently through other people's carefully edited highlights. This passive use invites comparison. We compare our ordinary daily lives with everyone else's best moments and feel that we are somehow falling behind.\n\nResearchers do not suggest that we delete our accounts. Instead, they recommend small changes: message a friend instead of just watching stories, turn off notifications during study hours, and remember that a feed is an advertisement of life, not life itself. Technology connects us only when we use it to reach out, not merely to look in.",
qs:[
{q:"What is the paradox described in the passage?",c:["Social media users have no friends.","More social media time can mean more loneliness.","Young people dislike sharing photos.","Connection is impossible online."],a:1,e:"第1段落: SNSに時間を使うほど孤独を感じる若者が多いという逆説。"},
{q:"Why can passive use make people feel worse?",c:["It uses too much battery.","It costs more money.","It leads people to compare themselves with others' best moments.","It deletes their photos."],a:2,e:"第2段落: 他人の「編集されたハイライト」と自分の日常を比較してしまうから。"},
{q:"What do researchers recommend?",c:["Deleting all social media accounts.","Using social media actively to reach out to friends.","Checking notifications during study hours.","Posting more edited photos."],a:1,e:"最終段落: アカウント削除ではなく、友達にメッセージを送るなどの能動的な使い方を勧めている。"}
]},
{
title:"The Surprising Science of Small Habits",
level:"やや難",
wc:184,
text:"When people decide to change their lives, they usually aim high: study three hours every day, run five kilometers every morning, give up sweets completely. These plans share one feature — they almost always fail within a few weeks.\n\nBehavioral scientists argue that the problem is not weak willpower but poor design. Willpower is like a battery that runs down during the day, so any plan that depends on it is fragile. Habits, on the other hand, run automatically, costing almost no mental energy. The key, then, is to make the desired action so small that it does not require willpower at all. Read one page. Do one push-up. Open the vocabulary app and answer just three questions.\n\nThis sounds too easy to matter, but small actions have two hidden powers. First, they lower the barrier to starting, and starting is the hardest part of any task. Second, each small success builds identity: you begin to see yourself as \"a person who studies every day.\" Once that identity takes root, growth follows naturally — not through pain, but through momentum.",
qs:[
{q:"Why do ambitious plans usually fail, according to the passage?",c:["People are naturally lazy.","They depend on willpower, which runs down.","Three hours of study is impossible.","Habits are harder than goals."],a:1,e:"第2段落: 意志力は消耗するバッテリーのようなもので、それに頼る計画はもろい。"},
{q:"What do behavioral scientists suggest we do?",c:["Make target actions extremely small.","Increase willpower through training.","Avoid setting any goals.","Punish ourselves for failure."],a:0,e:"第2段落: 意志力が不要なほど小さな行動にする（1ページ読む、3問だけ解く）。"},
{q:"What are the two powers of small actions?",c:["Saving money and saving time.","Lowering the barrier to start and building identity.","Improving health and grades.","Pleasing parents and teachers."],a:1,e:"最終段落: ①始めるハードルを下げる ②「毎日勉強する人」というアイデンティティを育てる。"}
]}
];
