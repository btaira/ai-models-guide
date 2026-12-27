// Version box. Bump VER on every published change; the commit title uses it too.
// SNAPSHOT is the date the model data was last reviewed, not the date of the release.
export const VER = 'v1.1';
export const SNAPSHOT = 'December 25, 2026';
export const NEXT_REFRESH = 'no fixed date';

export const models = [
  {
    id: 'claude-opus-5-6',
    name: 'Claude Opus 5.6',
    developer: 'Anthropic',
    access: 'Proprietary',
    aaScore: 65,
    aaUrl: 'https://artificialanalysis.ai/models',
    transparency: 'Categories only',
    corpus: 'Anthropic names training-data content categories (text, code, synthetic, math, RL preference data) in its training-data summary, without releasing the corpus, manifests, or mixture weights.',
    lineage: ['gpt-2', 'chatgpt-launch'],
    lineageNote: 'Decoder-only autoregressive pretraining with RLHF-style chat tuning, in the GPT-2/ChatGPT lineage.',
    evidenceNote: 'Released December 21, 2026; highest AA Intelligence Index v5.1.1 score (65, max effort) as of December 25, 2026. Category-level disclosure only.',
    primaryUrl: 'https://artificialanalysis.ai/articles/claude-opus-5-6-and-sonnet-5-6',
    primaryLabel: 'AA: Claude Opus 5.6',
    researchUrl: 'https://www.nber.org/papers/w33598',
    researchLabel: 'Books3 membership study',
    corpusUrl: null,
    bestFor: 'Top AA Intelligence Index v5.1.1 score (65) as of December 25, 2026; knowledge work and agentic coding.'
  },
  {
    id: 'claude-fable-5-2',
    name: 'Claude Fable 5.2',
    developer: 'Anthropic',
    access: 'Proprietary',
    aaScore: 62,
    aaUrl: 'https://artificialanalysis.ai/leaderboards/models',
    transparency: 'Categories only',
    corpus: 'Public internet; commercially licensed/non-public data; crowd-worker and opt-in user data; internally generated and synthetic material, per Anthropic’s system-card index. Anthropic states a June 2026 training-data cutoff for Fable 5.2 and points to its Transparency Hub for more detail.',
    lineage: ['gpt-2', 'chatgpt-launch'],
    lineageNote: 'Decoder-only autoregressive pretraining with RLHF-style chat tuning; Anthropic has not disclosed dense-vs-MoE architecture for the Fable/Mythos line.',
    evidenceNote: 'Anthropic discloses source categories in its system-card index, but not dataset names, document manifests, mixture weights, or a downloadable corpus; the full Fable/Mythos 5.2 system-card PDF exceeded this review’s size limit to fetch directly.',
    primaryUrl: 'https://www.anthropic.com/system-cards',
    primaryLabel: 'Anthropic system cards',
    researchUrl: 'https://www.nber.org/papers/w33598',
    researchLabel: 'Books3 membership study',
    corpusUrl: null,
    bestFor: 'AA Intelligence Index v5.1.1 score 62 (max effort), #3 overall behind Claude Opus 5.6; broad knowledge work and long-horizon agentic tasks.'
  },
  {
    id: 'gpt-6-3-astra',
    name: 'GPT-6.3 Astra',
    developer: 'OpenAI',
    access: 'Proprietary',
    aaScore: 61,
    aaUrl: 'https://artificialanalysis.ai/models',
    transparency: 'Minimal disclosure',
    corpus: 'The GPT-6.3 system card states models are "trained on diverse datasets that were processed and filtered to reduce the amount of personal information they contained," without naming source categories in the sections reviewed.',
    lineage: ['gpt-2', 'chatgpt-launch'],
    lineageNote: 'Same lab’s direct decoder-only lineage from GPT-2 through ChatGPT; OpenAI has not disclosed GPT-6.3’s architecture.',
    evidenceNote: 'Shipped December 11, 2026, superseding GPT-6.2 Astra (deprecated, no current-index score). AA v5.1.1 score 61 (max). Disclosure remains generic; no source categories named.',
    primaryUrl: 'https://artificialanalysis.ai/models',
    primaryLabel: 'AA leaderboard',
    researchUrl: 'https://arxiv.org/abs/2305.00118',
    researchLabel: 'GPT book archaeology',
    corpusUrl: null,
    bestFor: 'Frontier reasoning, coding, and complex professional work in the API and ChatGPT; the first OpenAI model to externally clear the High threshold for AI self-improvement under its Preparedness Framework.'
  },
  {
    id: 'kimi-k3-1-pro',
    name: 'Kimi K3.1 Pro',
    developer: 'Moonshot AI',
    access: 'Open weights · custom license',
    aaScore: 43,
    aaUrl: 'https://artificialanalysis.ai/leaderboards/models',
    transparency: 'Minimal disclosure',
    corpus: 'Mixture-of-experts: 2.8T total / 104B activated parameters across 896 experts (16 routed + 2 shared per token), with a native MoonViT-V2 vision encoder (401M params) for multimodal input; post-trained from Kimi K3.',
    lineage: ['gpt-2', 'chatgpt-launch', 'gshard'],
    lineageNote: 'The model card confirms a mixture-of-experts design, continuing GShard’s MoE-and-sharding approach.',
    evidenceNote: 'UNVERIFIED categories: no Moonshot training-data category disclosure found in primary sources as of Dec 25, 2026, so labeled Minimal. Kimi K3.2 Flash (AA 44) shipped Dec 22 but weights/license are not yet published, so K3.1 Pro remains top published open-weight model.',
    primaryUrl: 'https://huggingface.co/moonshotai/Kimi-K3.1-Pro',
    primaryLabel: 'Kimi K3.1 Pro model card',
    researchUrl: 'https://www.nature.com/articles/s41467-026-68862-x',
    researchLabel: 'Cross-model data audit method',
    corpusUrl: null,
    bestFor: 'Top-ranked published open-weight model on AA v5.1.1 (43) as of December 25, 2026; native multimodal input, 1M-token context, and agentic coding/document work.'
  },
  {
    id: 'grok-4-7',
    name: 'Grok 4.7',
    developer: 'SpaceXAI',
    access: 'Proprietary',
    aaScore: 34,
    aaUrl: 'https://artificialanalysis.ai/leaderboards/models',
    transparency: 'Categories only',
    corpus: 'Grok 4.7 model card (Sep 21, 2026) names broad sources: publicly available data, internally generated data, and other data SpaceXAI has rights to, plus SFT/RL. Pretraining cutoff June 2026, supplemental data through August 2026; developer docs state May 2026 knowledge cutoff (conflict flagged).',
    lineage: ['gpt-2', 'chatgpt-launch'],
    lineageNote: 'xAI disclosed Grok-1 as mixture-of-experts, but Grok 4.7’s specific architecture has not been published.',
    evidenceNote: 'Model card exists (media.x.ai PDF); category disclosure is vaguer than Anthropic/Google. Cutoff conflict: card June/August 2026 vs docs May 2026.',
    primaryUrl: 'https://media.x.ai/v1/website/4p7card-5eccc980.pdf',
    primaryLabel: 'Grok 4.7 model card',
    researchUrl: 'https://aclanthology.org/2025.naacl-long.99/',
    researchLabel: 'Data-imprint identification paper',
    corpusUrl: null,
    bestFor: 'Coding, agentic tasks, and knowledge work via the xAI API; corpus-level and even category-level provenance are not available.'
  },
  {
    id: 'glm-5-4',
    name: 'GLM-5.4',
    developer: 'Z.ai',
    access: 'Open weights · custom license',
    aaScore: 37,
    aaUrl: 'https://artificialanalysis.ai/models',
    transparency: 'Categories only',
    corpus: 'GLM-5 family training-content summary names web documents, reference, scientific/code/math/multilingual text, synthetic reasoning and RL data (>10T tokens). GLM-5.4: 754B parameters, 1M-token context; weights released December 23, 2026.',
    lineage: ['gpt-2', 'chatgpt-launch', 'gshard'],
    lineageNote: 'GLM’s MoE design, continued from GLM-4.5 onward, follows GShard’s mixture-of-experts approach.',
    evidenceNote: 'License is the custom GLM-5.4 License, NOT MIT: model-as-a-service operators above $1B aggregate revenue need Z.AI security review. (GLM-5.3 flagship was likewise custom-licensed, 1M context — earlier guide errors corrected Dec 25, 2026.)',
    primaryUrl: 'https://huggingface.co/zai-org/GLM-5.3/blob/main/LICENSE',
    primaryLabel: 'GLM license text',
    researchUrl: 'https://www.dataprovenance.org/',
    researchLabel: 'Data Provenance Explorer',
    corpusUrl: null,
    bestFor: 'Open-weight coding and agentic engineering; AA v5.1.1 score 37. Custom license — check the MaaS revenue gate before commercial deployment.'
  },
  {
    id: 'gemini-4-neon',
    name: 'Gemini 4 Neon',
    developer: 'Google DeepMind',
    access: 'Proprietary',
    aaScore: 59,
    aaUrl: 'https://artificialanalysis.ai/models',
    transparency: 'Categories only',
    corpus: 'Training data "adapted from Gemini 4 Carbon," itself based on Gemini 4 Argon: publicly available web documents, text, code, images, audio and video; downloadable public datasets; crawler data; licensed and controlled user data; workforce-generated and synthetic data, per Argon’s model card.',
    lineage: ['gpt-2', 'chatgpt-launch', 'lamda', 'palm'],
    lineageNote: 'Google names Gemini a direct successor to its LaMDA (dialogue) and PaLM (scale) lineage; MoE use in some variants is reported but not officially confirmed.',
    evidenceNote: 'Neon’s own model card documents its data by reference back to Carbon and Argon’s cards rather than repeating the disclosure directly; no dataset names, source-file manifest, mixture weights, or corpus download are given at any tier. Google’s Neon launch post and the Carbon model card each report a different Intelligence Index score for their own model (61 vs. 59), which this review did not reconcile.',
    primaryUrl: 'https://deepmind.google/models/model-cards/gemini-4-neon/',
    primaryLabel: 'Gemini 4 Neon model card',
    researchUrl: 'https://www.nber.org/papers/w33598',
    researchLabel: 'Books3 membership study',
    corpusUrl: null,
    bestFor: 'Complex coding, analytical reasoning, and production enterprise workflows; Google positions sibling tier Gemini 4 Carbon for the hardest long-horizon agentic work.'
  },
  {
    id: 'deepseek-v4-1-flash',
    name: 'DeepSeek V4.1 Flash 1214',
    developer: 'DeepSeek',
    access: 'Open weights · MIT',
    aaScore: 40,
    aaUrl: 'https://artificialanalysis.ai/leaderboards/models',
    transparency: 'Categories only',
    corpus: 'DeepSeek-V4 family training data: public internet and licensed data, with additional long-document material (scientific papers, technical reports, code) and synthetic reasoning data, per the V4 technical report. V4.1 Flash is a later checkpoint in the same family (763B parameters per its Hugging Face listing).',
    lineage: ['gpt-2', 'chatgpt-launch', 'gshard'],
    lineageNote: 'DeepSeek’s published architecture is mixture-of-experts, in GShard’s MoE-and-sharding lineage.',
    evidenceNote: '1214 checkpoint shipped December 14, 2026 (AA v5.1.1 score 40, max). EU training-content summary names categories; no corpus manifest or mixture released.',
    primaryUrl: 'https://www.deepseek.com/en/transparency/',
    primaryLabel: 'DeepSeek transparency center',
    researchUrl: 'https://www.nature.com/articles/s41467-026-68862-x',
    researchLabel: 'Cross-model data audit method',
    corpusUrl: null,
    bestFor: 'Top permissively-licensed (MIT) open model after Ling-3.3-flash; low-cost reasoning, 1M context.'
  },
  {
    id: 'muse-glimmer-1-5',
    name: 'Muse Glimmer 1.5',
    developer: 'Meta',
    access: 'Open weights · Apache 2.0',
    aaScore: 31,
    aaUrl: 'https://artificialanalysis.ai/articles/meta-muse-glimmer-1-5',
    transparency: 'Minimal disclosure',
    corpus: '30B dense open-weight model released December 18, 2026. No training-corpus disclosure verified in this review.',
    lineage: ['gpt-2', 'chatgpt-launch'],
    lineageNote: 'Dense decoder-only design in the GPT-2/ChatGPT lineage.',
    evidenceNote: 'UNVERIFIED disclosure: labeled Minimal until a primary training-data disclosure is cited. Highest-scoring open-weights model under 40B on AA v5.1 (31), ahead of Qwen4-35B-A3B (24 on v5.1.1, ~57B stored parameters).',
    primaryUrl: 'https://artificialanalysis.ai/articles/meta-muse-glimmer-1-5',
    primaryLabel: 'AA: Muse Glimmer 1.5',
    researchUrl: 'https://www.dataprovenance.org/',
    researchLabel: 'Data Provenance Explorer',
    corpusUrl: null,
    bestFor: 'Small/local open-weight deployment under Apache 2.0; strongest sub-40B open model scored by AA.'
  },
  {
    id: 'ling-3-3-flash',
    name: 'Ling-3.3-flash',
    developer: 'inclusionAI (Ant)',
    access: 'Open weights · MIT',
    aaScore: 41,
    aaUrl: 'https://artificialanalysis.ai/changelog',
    transparency: 'Minimal disclosure',
    corpus: '560B total / 25B active mixture-of-experts, 1M-token context, released December 24, 2026. No training-corpus disclosure verified in this review.',
    lineage: ['gpt-2', 'chatgpt-launch', 'gshard'],
    lineageNote: 'Mixture-of-experts design in GShard’s MoE-and-sharding lineage.',
    evidenceNote: 'UNVERIFIED disclosure: labeled Minimal until a primary training-data disclosure is cited. AA v5.1.1 score 41 — top permissively-licensed (MIT) open-weights model as of Dec 25, 2026.',
    primaryUrl: 'https://artificialanalysis.ai/changelog',
    primaryLabel: 'AA changelog',
    researchUrl: 'https://www.dataprovenance.org/',
    researchLabel: 'Data Provenance Explorer',
    corpusUrl: null,
    bestFor: 'MIT-licensed open engineering at frontier-adjacent capability; check disclosure before provenance-sensitive use.'
  },
  {
    id: 'olmo-3',
    name: 'OLMo 3.1 32B Instruct',
    developer: 'Ai2',
    access: 'Open weights · Apache 2.0 (data ODC-BY)',
    aaScore: null,
    aaUrl: 'https://artificialanalysis.ai/evaluations/artificial-analysis-openness-index',
    transparency: 'Full corpus',
    corpus: 'Dolma 3 pretraining pool plus a long-context mix, a Dolma 3 mid-training mix, and the Olmo-3 post-training collection — all published and downloadable. Ai2 calls this Instruct tier "our most capable fully open chat model to date."',
    lineage: ['gpt-2'],
    lineageNote: 'Dense decoder-only, continuing GPT-2’s fully-open release model with a documented recipe in T5’s spirit of published data and code.',
    evidenceNote: 'Ai2 publishes downloadable datasets/mixtures, code, recipes, checkpoints, logs. Weights/code Apache 2.0; Dolma 3/Dolci data ODC-BY. AA Openness 89, no AA Intelligence score.',
    primaryUrl: 'https://huggingface.co/allenai/Olmo-3.1-32B-Instruct',
    primaryLabel: 'OLMo 3.1 32B Instruct model card',
    researchUrl: 'https://allenai.org/papers/olmo3',
    researchLabel: 'OLMo 3 technical report',
    corpusUrl: 'https://huggingface.co/datasets/allenai/dolma3',
    bestFor: 'Training-data provenance, reproducibility, data-mixture research, and output tracing with OLMoTrace.'
  },
  {
    id: 'apertus-1-5',
    name: 'Apertus 1.5 70B',
    developer: 'Swiss AI Initiative',
    access: 'Open weights · Apache 2.0',
    aaScore: null,
    aaUrl: 'https://artificialanalysis.ai/leaderboards/models',
    transparency: 'Full corpus',
    corpus: 'Continued pretraining to 17T total tokens (15T base + 2T) on a public-data multilingual corpus covering 1,000+ languages, reconstructed using published source lists, filtering rules, opt-outs, and preprocessing scripts.',
    lineage: ['gpt-2'],
    lineageNote: 'Dense decoder-only with a fully reconstructable corpus, in GPT-2’s open-release spirit; its multilingual scale echoes GShard’s goals without using MoE.',
    evidenceNote: 'Apertus publishes weights, code, checkpoints, data composition, reconstruction scripts. AA Openness 89 attaches to Apertus 70B v1.0; 1.5 has no AA row (not scored).',
    primaryUrl: 'https://apertus-ai.org/pages/documentation/',
    primaryLabel: 'Apertus documentation',
    researchUrl: 'https://spcl.inf.ethz.ch/Publications/.pdf/2026_acl_apertus.pdf',
    researchLabel: 'Apertus technical paper',
    corpusUrl: 'https://github.com/swiss-ai/pretrain-data',
    bestFor: 'Transparent multilingual and European/Swiss deployments where auditability and reconstructability matter.'
  }
];

export const foundationalModels = [
  {
    id: 'bert',
    name: 'BERT',
    developer: 'Google AI Language · 2018',
    year: '2018',
    scale: '340M parameters (BERT-Large), pretrained on BooksCorpus and English Wikipedia (~3.3B words) with masked-language and next-sentence objectives.',
    primaryUse: 'Bidirectional encoder representations fine-tuned for classification, named-entity recognition, and question answering.',
    now: 'Encoder-only pretraining it popularized still underlies most embedding and retrieval models used for search and RAG.',
    primaryUrl: 'https://arxiv.org/abs/1810.04805',
    primaryLabel: 'BERT paper'
  },
  {
    id: 'gpt-2',
    name: 'GPT-2',
    developer: 'OpenAI · 2019',
    year: '2019',
    scale: '1.5B parameters at full release, trained on WebText: ~8M documents (40GB) scraped from outbound Reddit links.',
    primaryUse: 'Autoregressive next-token prediction for open-ended text generation, demonstrated as a zero-shot multitask learner.',
    now: 'Established the decoder-only, scale-first recipe that GPT-3, ChatGPT, and later frontier chat models continued.',
    primaryUrl: 'https://openai.com/index/better-language-models/',
    primaryLabel: 'GPT-2 release post'
  },
  {
    id: 'xlnet',
    name: 'XLNet',
    developer: 'Carnegie Mellon University & Google Brain · 2019',
    year: '2019',
    scale: '~340M parameters (XLNet-Large), trained on BooksCorpus, Wikipedia, Giga5, ClueWeb, and Common Crawl (~33B words).',
    primaryUse: 'Permutation-based autoregressive pretraining that captures bidirectional context without BERT’s masking.',
    now: 'A research line largely absorbed into later encoder work; day-to-day use shifted to RoBERTa and T5-style models.',
    primaryUrl: 'https://arxiv.org/abs/1906.08237',
    primaryLabel: 'XLNet paper'
  },
  {
    id: 'roberta',
    name: 'RoBERTa',
    developer: 'Meta AI (Facebook AI Research) · 2019',
    year: '2019',
    scale: '355M parameters (RoBERTa-Large), trained on 160GB of text: BookCorpus+Wikipedia, CC-News, OpenWebText, and Stories.',
    primaryUse: 'A more heavily and longer-trained BERT recipe, tuned for text classification and named-entity recognition.',
    now: 'Remains a common lightweight baseline encoder for classification tasks where a full LLM is unnecessary.',
    primaryUrl: 'https://arxiv.org/abs/1907.11692',
    primaryLabel: 'RoBERTa paper'
  },
  {
    id: 't5',
    name: 'T5',
    developer: 'Google Research · 2019',
    year: '2019',
    scale: 'Up to 11B parameters, trained on C4 (Colossal Clean Crawled Corpus), ~750GB of filtered Common Crawl text.',
    primaryUse: 'Casts every NLP task — translation, summarization, classification — as text-to-text generation.',
    now: 'The text-to-text framing carried forward into instruction-tuned and multitask training used by current models.',
    primaryUrl: 'https://arxiv.org/abs/1910.10683',
    primaryLabel: 'T5 paper'
  },
  {
    id: 'gshard',
    name: 'GShard',
    developer: 'Google · 2020',
    year: '2020',
    scale: '600B-parameter sparsely-gated mixture-of-experts model for multilingual machine translation across 100+ languages.',
    primaryUse: 'A sharding and conditional-computation system for training multi-hundred-billion-parameter models efficiently.',
    now: 'Its MoE and sharding techniques are the direct ancestor of the mixture-of-experts designs in today’s largest open and closed models.',
    primaryUrl: 'https://arxiv.org/abs/2006.16668',
    primaryLabel: 'GShard paper'
  },
  {
    id: 'lamda',
    name: 'LaMDA',
    developer: 'Google · 2022',
    year: '2022',
    scale: '137B parameters, pretrained on 1.56T words (~570GB) of public dialogue data and web text.',
    primaryUse: 'A dialogue-specialized model tuned for open-domain conversational applications.',
    now: 'Never released standalone; its dialogue training informed Google’s subsequent Bard/Gemini assistant work.',
    primaryUrl: 'https://arxiv.org/abs/2201.08239',
    primaryLabel: 'LaMDA paper'
  },
  {
    id: 'palm',
    name: 'PaLM',
    developer: 'Google Research · 2022',
    year: '2022',
    scale: '540B parameters, trained on 780B tokens of multilingual web pages, books, Wikipedia, conversation, and code.',
    primaryUse: 'Demonstrated large-scale few-shot reasoning, code generation, and multilingual understanding via the Pathways system.',
    now: 'Superseded by Google’s Gemini family, which absorbed and extended its scaling and reasoning results.',
    primaryUrl: 'https://arxiv.org/abs/2204.02311',
    primaryLabel: 'PaLM paper'
  },
  {
    id: 'sparrow',
    name: 'Sparrow',
    developer: 'DeepMind · 2022',
    year: '2022',
    scale: 'Built on a 70B-parameter Chinchilla-family model, fine-tuned with RLHF plus rules and live Google Search evidence citation.',
    primaryUse: 'A research prototype dialogue agent studying helpfulness, correctness, and harm-reduction rules together.',
    now: 'Never publicly released; its rule-conditioned RLHF and evidence-citation approach fed into later Google/DeepMind assistant safety work.',
    primaryUrl: 'https://arxiv.org/abs/2209.14375',
    primaryLabel: 'Sparrow paper'
  },
  {
    id: 'chatgpt-launch',
    name: 'ChatGPT (initial release)',
    developer: 'OpenAI · 2022',
    year: '2022',
    scale: 'Built on a GPT-3.5-series model (~175B parameters), fine-tuned with instruction data and RLHF.',
    primaryUse: 'General-purpose conversational assistant covering language modeling, generation, sentiment analysis, and translation.',
    now: 'Superseded within OpenAI’s own lineup by GPT-4 and later models; see the current reference models above for today’s frontier.',
    primaryUrl: 'https://openai.com/index/chatgpt/',
    primaryLabel: 'ChatGPT launch post'
  }
];

const routes = {
  'knowledge-work': 'claude-opus-5-6',
  coding: 'claude-opus-5-6',
  provenance: 'olmo-3',
  'open-frontier': 'kimi-k3-1-pro',
  'open-engineering': 'ling-3-3-flash',
  multilingual: 'apertus-1-5',
  multimodal: 'gemini-4-neon',
  budget: 'deepseek-v4-1-flash'
};

export const advisorChoices = [
  { priority: 'knowledge-work', icon: 'KW', label: 'Knowledge work', detail: 'Best overall' },
  { priority: 'coding', icon: 'CD', label: 'Agentic coding', detail: 'Build and debug' },
  { priority: 'provenance', icon: 'PR', label: 'Training provenance', detail: 'Inspectable corpus' },
  { priority: 'open-frontier', icon: 'OF', label: 'Open frontier', detail: 'Top open weights' },
  { priority: 'open-engineering', icon: 'EN', label: 'Open engineering', detail: 'MIT-licensed weights' },
  { priority: 'multilingual', icon: 'ML', label: 'Multilingual', detail: 'Transparent data' },
  { priority: 'multimodal', icon: 'MM', label: 'Multimodal', detail: 'Long context' },
  { priority: 'budget', icon: '$', label: 'Budget', detail: 'Capable and efficient' }
];

export function renderAdvisorChoices(activePriority = 'knowledge-work') {
  return advisorChoices.map((choice) => `
    <button class="advisor-choice${choice.priority === activePriority ? ' is-active' : ''}"
      type="button"
      data-priority="${choice.priority}"
      aria-pressed="${choice.priority === activePriority}">
      <span class="advisor-choice__icon" aria-hidden="true">${choice.icon}</span>
      <span>
        <strong>${choice.label}</strong>
        <small>${choice.detail}</small>
      </span>
    </button>
  `).join('');
}

export function recommendModel(priority) {
  const selectedId = routes[priority] ?? routes['knowledge-work'];
  return models.find((model) => model.id === selectedId);
}

const transparencyClasses = {
  'Full corpus': 'badge badge-full',
  'Categories only': 'badge badge-partial',
  'Minimal disclosure': 'badge badge-minimal'
};

function link(url, label) {
  return `<a href="${url}" target="_blank" rel="noreferrer">${label}<span aria-hidden="true"> ↗</span></a>`;
}

export function renderVersionBox() {
  const unverified = models.filter((model) => model.evidenceNote.startsWith('UNVERIFIED')).length;
  return [
    `<span class="vb-ver">${VER}</span>`,
    `<span class="vb-date">Data snapshot ${SNAPSHOT}</span>`,
    unverified ? `<span class="vb-stale">${unverified} of ${models.length} models: training-data disclosure unverified</span>` : '',
    `<span class="vb-fresh">Next refresh: ${NEXT_REFRESH}</span>`
  ].join('');
}

function renderModels() {
  const container = document.querySelector('#model-list');
  if (!container) return;

  container.innerHTML = models.map((model) => `
    <article class="model-card" data-model="${model.id}">
      <div class="model-card__top">
        <div>
          <p class="eyebrow">${model.developer}</p>
          <h3>${model.name}</h3>
        </div>
        <span class="${transparencyClasses[model.transparency]}">${model.transparency}</span>
      </div>
      <p class="access">${model.access}</p>
      <div class="score-row">
        <span>AA Intelligence Index</span>
        <strong>${model.aaScore ?? 'Not scored'}</strong>
      </div>
      <p class="corpus">${model.corpus}</p>
      <div class="lineage-row">
        <span class="lineage-label">Foundational lineage:</span>
        ${model.lineage.map((id) => {
          const ancestor = foundationalModels.find((foundational) => foundational.id === id);
          return ancestor ? `<a class="lineage-badge" href="#foundational-${ancestor.id}">${ancestor.name}</a>` : '';
        }).join('')}
      </div>
      <p class="lineage-note">${model.lineageNote}</p>
      <p class="evidence"><strong>Evidence boundary:</strong> ${model.evidenceNote}</p>
      <p class="best"><strong>Best fit:</strong> ${model.bestFor}</p>
      <div class="source-links">
        ${link(model.primaryUrl, model.primaryLabel)}
        ${model.corpusUrl ? link(model.corpusUrl, 'Corpus / reconstruction') : link(model.researchUrl, model.researchLabel)}
        ${link(model.aaUrl, 'Performance source')}
      </div>
    </article>
  `).join('');
}

function renderFoundational() {
  const container = document.querySelector('#foundational-list');
  if (!container) return;

  container.innerHTML = foundationalModels.map((model) => `
    <article class="legacy-card" id="foundational-${model.id}" data-model="${model.id}">
      <div class="legacy-card__top">
        <div>
          <p class="eyebrow">${model.developer}</p>
          <h3>${model.name}</h3>
        </div>
        <span class="legacy-year">${model.year}</span>
      </div>
      <p class="scale">${model.scale}</p>
      <p class="use"><strong>Built for:</strong> ${model.primaryUse}</p>
      <p class="now"><strong>Since then:</strong> ${model.now}</p>
      <div class="source-links">
        ${link(model.primaryUrl, model.primaryLabel)}
      </div>
    </article>
  `).join('');
}

function renderRecommendation(priority) {
  const result = recommendModel(priority);
  const container = document.querySelector('#advisor-result');
  if (!container) return;

  container.innerHTML = `
    <div>
      <p class="eyebrow">Recommended route</p>
      <h3>${result.name}</h3>
      <p>${result.bestFor}</p>
    </div>
    <div class="advisor-result__meta">
      <span class="${transparencyClasses[result.transparency]}">${result.transparency}</span>
      <span>AA score: <strong>${result.aaScore ?? 'not published'}</strong></span>
      ${link(result.primaryUrl, 'Review evidence')}
    </div>
  `;
}

if (typeof document !== 'undefined') {
  document.querySelector('#verbar').innerHTML = renderVersionBox();
  document.querySelector('#ver').textContent = VER;
  renderModels();
  renderFoundational();
  const advisor = document.querySelector('#advisor-priorities');
  if (advisor) {
    const selectPriority = (priority) => {
      renderRecommendation(priority);
      for (const button of advisor.querySelectorAll('.advisor-choice')) {
        const isActive = button.dataset.priority === priority;
        button.classList.toggle('is-active', isActive);
        button.setAttribute('aria-pressed', String(isActive));
      }
    };

    advisor.innerHTML = renderAdvisorChoices();
    advisor.addEventListener('click', (event) => {
      const button = event.target.closest('.advisor-choice');
      if (button) selectPriority(button.dataset.priority);
    });
    selectPriority('knowledge-work');
  }
}
