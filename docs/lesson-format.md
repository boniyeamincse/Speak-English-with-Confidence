# SPEAK ENGLISH WITH CONFIDENCE · লেসন লেখার নিয়ম

[Technical docs](README.md) · [Lesson plan](lesson-plan.md) · [পাঠের নমুনা](introducing-myself.md) · [JSON](../json-bd/speak-01/lessons/001.json)

## পেজের বিন্যাস

শিরোনাম হবে `Topic 001 — Introducing Myself`। এর নিচে **Topic Objective** নম্বর ছাড়া থাকবে। এরপর নিচের ১৩টি সেকশন একই পেজে পরপর দেখাতে হবে।

| ক্রম | সেকশন | JSON ফিল্ড ও প্রদর্শনের নিয়ম |
| --- | --- | --- |
| ১ | Topic Introduction | `introduction` থেকে প্রতিটি অনুচ্ছেদ আলাদা করে দেখাতে হবে। |
| ২ | Easy Level — Speaking Questions & Answers | `levels.easy` থেকে Q1–Q3। সহজ, সরাসরি প্রশ্ন এবং ছোট উত্তর। |
| ৩ | Medium Level — Speaking Questions & Answers | `levels.medium` থেকে Q4–Q6। উত্তরে নিজের অভিজ্ঞতা বা কারণ যোগ করতে হবে। |
| ৪ | Advanced Level — Speaking Questions & Answers | `levels.advanced` থেকে Q7–Q9। বিস্তারিত ব্যাখ্যা ও উদাহরণ দিতে হবে। |
| ৫ | Vocabulary — English to Bangla | `answers` | প্রতিটি প্রশ্নের ভেতরে `{short, natural, detailed}`। তিনটি পৃথক ইংরেজি উত্তর। |
| `vocabulary` থেকে ক্রমিক নম্বর, ইংরেজি শব্দ, উদাহরণ বাক্য ও বাংলা অর্থ। |
| ৬ | English Definitions | একই তালিকায় যেসব শব্দে `definitionEn` আছে সেগুলো মূল ক্রমে দেখাতে হবে। নম্বর আবার 01 থেকে শুরু হবে। |
| ৭ | Useful Speaking Phrases | `phrases` থেকে ইংরেজি বাক্যাংশ ও বাংলা অর্থ পাশাপাশি দেখাতে হবে। |
| ৮ | Sentence Structures | বাক্য তৈরির নিয়ম ও সেই নিয়মে লেখা একটি উদাহরণ। |
| ৯ | Common Mistakes | ভুল বাক্য, শুদ্ধ বাক্য ও বাংলায় কারণ। |
| ১০ | Real-Life Conversation | দুই বক্তার পালাক্রমে বলা ছোট ইংরেজি সংলাপ। |
| ১১ | Speaking Practice | `structures` | `{pattern, example}` তালিকা |
| `mistakes` | `{incorrect, correct, reasonBn}` তালিকা |
| `conversation` | `{speaker, line}` তালিকা। দুই বক্তার নাম পুরো সংলাপে একই রাখুন। |
| `partChallenge` | `{title, minutes}`। পাঁচটি ইংরেজি নির্দেশনার তালিকা `minutes`। |
| `practice` থেকে ইংরেজি শিরোনাম ও বাংলায় কাজের নির্দেশনা। |
| ১২ | Self-Assessment | `assessment` থেকে প্রতিটি “I can…” বাক্যের পাশে চেকবক্স। |
| ১৩ | Final Practice Goal | `finalGoal` থেকে সময়, কী বলতে হবে এবং কীভাবে অনুশীলন করতে হবে তা দেখাতে হবে। |

প্রতিটি প্রশ্নের নিচে শুরুতে **Natural** দেখাবে। **Short** ও **Detailed** বেছে নেওয়া যাবে। একই পরিস্থিতির সংক্ষিপ্ত উত্তর, কথ্য উত্তর ও উদাহরণসহ বিস্তৃত উত্তর লিখুন। শিক্ষার্থীর নিজের তথ্যের জায়গায় প্রয়োজনে `[Your Name]` ব্যবহার করুন।

প্রতিটি পার্টের শেষ পাঠে Final Practice Goal-এর পর **Part Final Challenge** থাকবে। পাঁচটি নির্দেশনার প্রতিটির সময় এক মিনিট। [০০৬-এর উদাহরণ](../json-bd/speak-01/lessons/006.json) দেখুন। টাইমার ঐচ্ছিক। শেষে সব পাঠেই Completed থাকবে।

স্পিকার বাটন ইংরেজি লেখা পড়ে শোনায়। ব্রাউজারে ইংরেজি ভয়েস না থাকলে পাঠের স্থানীয় MP3 ব্যবহার করা হয়। লেখা বদলালে `python3 scripts/speech.py 001` কমান্ডে সংশ্লিষ্ট ID দিয়ে অডিও হালনাগাদ করুন।

## ক্যাটালগ

[ক্যাটালগে](../json-bd/speak-01/catalog.json) [পাঠতালিকার](lesson-plan.md) ২০০টি টপিক আছে। নিচে প্রথম ক্যাটাগরির দুটি এন্ট্রি দেখানো হয়েছে।

```json
{
  "parts": [
    {
      "id": "01",
      "title": "Personal Life & Introduction",
      "categories": [
        {
          "id": "01",
          "title": "Personal Life & Introduction",
          "topics": [
            { "id": "001", "title": "Introducing Myself", "status": "published" },
            { "id": "002", "title": "My Full Name and Identity", "status": "published" }
          ]
        }
      ]
    }
  ]
}
```

অ্যাপ ক্যাটালগের তালিকার ক্রম মেনে চলবে। ID স্ট্রিং হিসেবে রাখতে হবে যাতে শুরুর শূন্য অক্ষুণ্ণ থাকে। টপিকের শিরোনাম ও প্রকাশের অবস্থা কেবল ক্যাটালগে থাকবে।

## লেসন ফাইল

প্রতিটি পাঠের জন্য [001.json](../json-bd/speak-01/lessons/001.json)-এর গঠন অনুসরণ করতে হবে। নিচের সব ফিল্ড আবশ্যক। পৃথক শব্দের `definitionEn` ঐচ্ছিক। `partChallenge` শুধু পার্টের শেষ পাঠে আবশ্যক।

| ফিল্ড | ডেটার ধরন |
| --- | --- |
| `id` | ক্যাটালগ ও ফাইলের নামের সঙ্গে মেলা তিন অঙ্কের স্ট্রিং |
| `objective` | শিক্ষার্থী কী বলতে শিখবেন তা নিয়ে একটি অনুচ্ছেদ |
| `introduction`, `finalGoal` | প্রতিটি এক বা একাধিক অনুচ্ছেদের তালিকা |
| `levels` | `easy`, `medium`, `advanced` প্রতিটিতে ঠিক তিনটি `{question, answers}` অবজেক্ট |
| `answers` | প্রতিটি প্রশ্নের ভেতরে `{short, natural, detailed}`। তিনটি পৃথক ইংরেজি উত্তর। |
| `vocabulary` | `{word, meaningBn, example, definitionEn?}` অবজেক্টের তালিকা। অন্তত একটি শব্দের সংজ্ঞা দিতে হবে। |
| `phrases` | `{phrase, meaningBn}` অবজেক্টের তালিকা |
| `structures` | `{pattern, example}` তালিকা |
| `mistakes` | `{incorrect, correct, reasonBn}` তালিকা |
| `conversation` | `{speaker, line}` তালিকা। দুই বক্তার নাম পুরো সংলাপে একই রাখুন। |
| `partChallenge` | `{title, minutes}`। পাঁচটি ইংরেজি নির্দেশনার তালিকা `minutes`। |
| `practice` | `{title, instructionBn}` অবজেক্টের তালিকা |
| `assessment` | `{id, statement}` অবজেক্টের তালিকা। একই পাঠে স্কিল ID অনন্য ও স্থায়ী হবে। |

## নতুন পাঠ প্রকাশ

1. সূচির ID বেছে নিয়ে সেই নামে JSON ফাইল তৈরি করুন। যেমন 002-এর জন্য `json-bd/speak-01/lessons/002.json`। লেখা চলাকালে ক্যাটালগে `draft` রাখুন।
2. সব তালিকায় তথ্য দিন। প্রতিটি লেখার মান খালি নয় এমন স্ট্রিং হতে হবে। প্রশ্ন, টেবিলের সারি ও অনুশীলনের নম্বর প্রদর্শনের সময় তৈরি হবে। তিন স্তরে তিনটি করে প্রশ্ন নির্দিষ্ট। অন্য তালিকার দৈর্ঘ্য টপিকভেদে বদলাতে পারে।
3. বাংলা অর্থ, ইংরেজি সংজ্ঞা ও নমুনা উত্তর মিলিয়ে দেখুন। বাংলা অংশে `lang="bn"` এবং ইংরেজি অংশে `lang="en"` ব্যবহার করুন। প্রথম পাঠের মতো চূড়ান্ত লক্ষ্য যেন মুখে বলে যাচাই করা যায়।
4. পর্যালোচনা শেষে `published` করুন। বিল্ডের সময় ডুপ্লিকেট টপিক ID, প্রকাশিত পাঠের ফাইল অনুপস্থিতি, ID অমিল বা অসম্পূর্ণ ডেটা পাওয়া গেলে সংশ্লিষ্ট টপিক ও ফিল্ড দেখিয়ে বিল্ড থামাতে হবে।
