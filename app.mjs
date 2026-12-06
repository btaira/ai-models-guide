export const models = [
  {
    id: 'claude-fable-5-2',
    name: 'Claude Fable 5.2',
    developer: 'Anthropic',
    access: 'Proprietary',
    aaScore: 65,
    aaUrl: 'https://artificialanalysis.ai/leaderboards/models',
    gdpxScore: 16.4,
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
    bestFor: 'Highest-scoring model on the Artificial Analysis Intelligence Index as of December 2026; broad knowledge work and long-horizon agentic tasks. Claude Mythos 5.2 is the same underlying model with fewer safeguards, limited to vetted organizations.'
  },
  {
    id: 'gpt-6-2-astra',
    name: 'GPT-6.2 Astra',
    developer: 'OpenAI',
    access: 'Proprietary',
    aaScore: 62,
    aaUrl: 'https://artificialanalysis.ai/leaderboards/models',
    gdpxScore: 19.3,
    transparency: 'Minimal disclosure',
    corpus: 'The GPT-6.2 system card states models are "trained on diverse datasets that were processed and filtered to reduce the amount of personal information they contained," without naming source categories in the sections reviewed.',
    lineage: ['gpt-2', 'chatgpt-launch'],
    lineageNote: 'Same lab’s direct decoder-only lineage from GPT-2 through ChatGPT; OpenAI has not disclosed GPT-6.2’s architecture.',
    evidenceNote: 'This is a thinner data disclosure than earlier OpenAI system cards gave; the full ~258k-character GPT-6.2 card was not read in its entirety this review, so a fuller category breakdown may exist in sections not checked.',
    primaryUrl: 'https://deploymentsafety.openai.com/gpt-6-2-astra-sol',
    primaryLabel: 'GPT-6.2 system card',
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
    aaScore: 47,
    aaUrl: 'https://artificialanalysis.ai/leaderboards/models',
    transparency: 'Categories only',
    corpus: 'Mixture-of-experts: 2.8T total / 104B activated parameters across 896 experts (16 routed + 2 shared per token), with a native MoonViT-V2 vision encoder (401M params) for multimodal input; post-trained from Kimi K3.',
    lineage: ['gpt-2', 'chatgpt-launch', 'gshard'],
    lineageNote: 'The model card confirms a mixture-of-experts design, continuing GShard’s MoE-and-sharding approach.',
    evidenceNote: 'The model card documents architecture and license in detail, but the pretraining corpus itself — document manifest, mixture weights, or reconstruction recipe — is not released.',
    primaryUrl: 'https://huggingface.co/moonshotai/Kimi-K3.1-Pro',
    primaryLabel: 'Kimi K3.1 Pro model card',
    researchUrl: 'https://www.nature.com/articles/s41467-026-68862-x',
    researchLabel: 'Cross-model data audit method',
    corpusUrl: null,
    bestFor: 'Top-ranked open-weight model on the Intelligence Index as of December 2026; native multimodal input, 1M-token context, and agentic coding/document work.'
  },
  {
    id: 'grok-4-7',
    name: 'Grok 4.7',
    developer: 'SpaceXAI',
    access: 'Proprietary',
    aaScore: 35,
    aaUrl: 'https://artificialanalysis.ai/leaderboards/models',
    transparency: 'Minimal disclosure',
    corpus: 'No official model card was found for Grok 4.7; xAI’s developer docs give only a May 2026 knowledge cutoff and API/context specifications, with no named training-data sources.',
    lineage: ['gpt-2', 'chatgpt-launch'],
    lineageNote: 'xAI disclosed Grok-1 as mixture-of-experts, but Grok 4.7’s specific architecture has not been published.',
    evidenceNote: 'xAI has not published a training-data disclosure for Grok 4.7 that this review could reach; x.ai’s own site blocks automated fetches, so this is based on the developer documentation at docs.grok.com rather than a model-card PDF. Sources also disagree on the company’s current name — the docs call it "SpaceXSI," the API/SDK branding says "xAI," and Artificial Analysis labels it "SpaceXAI" (the name used here); no current source cleanly resolves this, so the developer field is left as is.',
    primaryUrl: 'https://docs.grok.com/developers/grok-4-7',
    primaryLabel: 'Grok 4.7 developer docs',
    researchUrl: 'https://aclanthology.org/2025.naacl-long.99/',
    researchLabel: 'Data-imprint identification paper',
    corpusUrl: null,
    bestFor: 'Coding, agentic tasks, and knowledge work via the xAI API; corpus-level and even category-level provenance are not available.'
  },
  {
    id: 'glm-5-3',
    name: 'GLM-5.3',
    developer: 'Z.ai',
    access: 'Open weights · custom license',
    aaScore: 32,
    aaUrl: 'https://artificialanalysis.ai/articles/artificial-analysis-intelligence-index-v5',
    transparency: 'Categories only',
    corpus: 'Uses the same base model as GLM-5.2 — gains come entirely from post-training. Mixture-of-experts architecture (tagged glm_moe_dsa) at 753B parameters, trained on the GLM-5 family’s multilingual web, code, mathematics, scientific, and agent-trajectory pretraining data described in the GLM-5 technical report.',
    lineage: ['gpt-2', 'chatgpt-launch', 'gshard'],
    lineageNote: 'GLM’s MoE design, continued from GLM-4.5 onward, follows GShard’s mixture-of-experts approach.',
    evidenceNote: 'The model card confirms parameter count and license tag but not activated-parameter count, mixture weights, or a downloadable corpus. A newer GLM-5.4 appears on the Artificial Analysis leaderboard (score 42), but its model card returned "unauthorized" in this review and could not be verified.',
    primaryUrl: 'https://huggingface.co/zai-org/GLM-5.3',
    primaryLabel: 'GLM-5.3 model card',
    researchUrl: 'https://www.dataprovenance.org/',
    researchLabel: 'Data Provenance Explorer',
    corpusUrl: null,
    bestFor: 'Open-weight coding and agentic engineering workloads; same base capability as GLM-5.2 with a fully post-trained reasoning layer on top.'
  },
  {
    id: 'gemini-4-neon',
    name: 'Gemini 4 Neon',
    developer: 'Google DeepMind',
    access: 'Proprietary',
    aaScore: 62,
    aaUrl: 'https://artificialanalysis.ai/leaderboards/models',
    gdpxScore: 10.1,
    transparency: 'Categories only',
    corpus: 'Training data "adapted from Gemini 4 Carbon," itself based on Gemini 4 Argon: publicly available web documents, text, code, images, audio and video; downloadable public datasets; crawler data; licensed and controlled user data; workforce-generated and synthetic data, per Argon’s model card.',
    lineage: ['gpt-2', 'chatgpt-launch', 'lamda', 'palm'],
    lineageNote: 'Google names Gemini a direct successor to its LaMDA (dialogue) and PaLM (scale) lineage; MoE use in some variants is reported but not officially confirmed.',
    evidenceNote: 'Neon’s own model card documents its data by reference back to Carbon and Argon’s cards rather than repeating the disclosure directly; no dataset names, source-file manifest, mixture weights, or corpus download are given at any tier. Google’s Neon launch post (61) and the Carbon model card (59) each self-reported a different Intelligence Index score at launch; the live Artificial Analysis leaderboard, checked December 6, 2026, lists Gemini 4 Neon (Xhigh) at 62, matching the score used here.',
    primaryUrl: 'https://deepmind.google/models/model-cards/gemini-4-neon/',
    primaryLabel: 'Gemini 4 Neon model card',
    researchUrl: 'https://www.nber.org/papers/w33598',
    researchLabel: 'Books3 membership study',
    corpusUrl: null,
    bestFor: 'Complex coding, analytical reasoning, and production enterprise workflows; Google positions sibling tier Gemini 4 Carbon for the hardest long-horizon agentic work.'
  },
  {
    id: 'deepseek-v4-1-flash',
    name: 'DeepSeek V4.1 Flash',
    developer: 'DeepSeek',
    access: 'Open weights · MIT',
    aaScore: 32,
    aaUrl: 'https://artificialanalysis.ai/leaderboards/models',
    transparency: 'Categories only',
    corpus: 'DeepSeek-V4 family training data: public internet and licensed data, with additional long-document material (scientific papers, technical reports, code) and synthetic reasoning data, per the V4 technical report. V4.1 Flash is a later checkpoint in the same family (763B parameters per its Hugging Face listing).',
    lineage: ['gpt-2', 'chatgpt-launch', 'gshard'],
    lineageNote: 'DeepSeek’s published architecture is mixture-of-experts, in GShard’s MoE-and-sharding lineage.',
    evidenceNote: 'The transparency center publishes a model card and technical report for the V4.0 release, but neither the complete corpus, source-file manifest, nor mixture for the newer V4.1 Flash checkpoint scored here is available.',
    primaryUrl: 'https://www.deepseek.com/en/transparency/',
    primaryLabel: 'DeepSeek transparency center',
    researchUrl: 'https://www.nature.com/articles/s41467-026-68862-x',
    researchLabel: 'Cross-model data audit method',
    corpusUrl: null,
    bestFor: 'Current top-scoring DeepSeek checkpoint on the Intelligence Index among released weights; low-cost reasoning and long-document work.'
  },
  {
    id: 'qwen4-35b-a3b',
    name: 'Qwen4-35B-A3B',
    developer: 'Alibaba Qwen',
    access: 'Open weights · Apache 2.0',
    aaScore: 25,
    aaUrl: 'https://artificialanalysis.ai/leaderboards/models',
    transparency: 'Categories only',
    corpus: 'Confirmed mixture-of-experts architecture: 35B total parameters (3B activated) plus 20B n-gram-embedding and 2B multi-token-prediction parameters, 256 experts (8 routed + 1 shared activated), natively 1M-token context. Part of the open-weight Qwen4 series, distinct from the proprietary Qwen4-Max flagship tier.',
    lineage: ['gpt-2', 'chatgpt-launch', 'gshard'],
    lineageNote: 'Confirmed mixture-of-experts design, in GShard’s MoE lineage; Qwen4-Max, the family’s higher-scoring flagship, is not open-weight.',
    evidenceNote: 'The model card documents architecture and license but not the pretraining corpus; Qwen’s "training-data-summary" page returned no usable content in this review, so a family-level data summary could not be confirmed.',
    primaryUrl: 'https://huggingface.co/Qwen/Qwen4-35B-A3B',
    primaryLabel: 'Qwen4-35B-A3B model card',
    researchUrl: 'https://www.dataprovenance.org/',
    researchLabel: 'Data Provenance Explorer',
    corpusUrl: null,
    bestFor: 'Open-weight, Apache-licensed deployment with a confirmed MoE architecture and 1M-token context; the proprietary Qwen4-Max tier scores higher but is not open.'
  },
  {
    id: 'olmo-3',
    name: 'OLMo 3.1 32B Instruct',
    developer: 'Ai2',
    access: 'Open weights · Apache 2.0',
    aaScore: null,
    aaUrl: 'https://artificialanalysis.ai/leaderboards/models',
    transparency: 'Full corpus',
    corpus: 'Dolma 3 pretraining pool plus a long-context mix, a Dolma 3 mid-training mix, and the Olmo-3 post-training collection — all published and downloadable. Ai2 calls this Instruct tier "our most capable fully open chat model to date."',
    lineage: ['gpt-2'],
    lineageNote: 'Dense decoder-only, continuing GPT-2’s fully-open release model with a documented recipe in T5’s spirit of published data and code.',
    evidenceNote: 'Ai2 publishes the model flow: downloadable datasets and mixtures, training code, recipes, checkpoints, logs, and post-training data.',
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
    corpus: 'A 15T-token, public-data multilingual corpus covering 1,000+ languages, reconstructed using published source lists, filtering rules, opt-outs, and preprocessing scripts.',
    lineage: ['gpt-2'],
    lineageNote: 'Dense decoder-only with a fully reconstructable corpus, in GPT-2’s open-release spirit; its multilingual scale echoes GShard’s goals without using MoE.',
    evidenceNote: 'Apertus publishes weights, training and evaluation code, documentation, checkpoints, data composition, and scripts that reconstruct the pretraining corpus — though the scripts note they require adjusting to a specific compute environment rather than running out of the box.',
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

// Weighting method for capability-driven priorities (knowledge-work, coding): blend each
// model's Artificial Analysis Intelligence Index with SemiAnalysis's GDPx economic-task
// score where this review directly confirmed one (gdpxScore, checked against
// https://gdpx.semianalysis.com/ on December 6, 2026), then apply a small transparency
// tiebreaker. GDPx currently covers only a handful of mostly-proprietary models; a model
// without a confirmed GDPx score falls back to its Intelligence Index score alone rather
// than being penalized for a benchmark that hasn't evaluated it. Corpus-specific priorities
// (provenance, multilingual) and open-weight-pool priorities (open-frontier,
// open-engineering, budget) stay on their existing single-axis criteria below, since GDPx
// doesn't currently cover those candidate pools well enough to weigh in.
const TRANSPARENCY_WEIGHT = {
  'Full corpus': 4,
  'Categories only': 0,
  'Minimal disclosure': -4
};

export function performanceScore(model) {
  if (model.aaScore == null) return null;
  if (model.gdpxScore == null) return model.aaScore;
  const gdpxOnAaScale = Math.min(100, (model.gdpxScore / 20) * 100);
  return model.aaScore * 0.6 + gdpxOnAaScale * 0.4;
}

export function compositeScore(model) {
  const performance = performanceScore(model);
  return performance == null ? null : performance + (TRANSPARENCY_WEIGHT[model.transparency] ?? 0);
}

function bestByComposite(candidates) {
  return candidates
    .map((model) => ({ model, score: compositeScore(model) }))
    .filter((entry) => entry.score != null)
    .sort((a, b) => (b.score - a.score) || (b.model.aaScore - a.model.aaScore))[0].model;
}

const bestOverallId = bestByComposite(models).id;

const routes = {
  'knowledge-work': bestOverallId,
  coding: bestOverallId,
  provenance: 'olmo-3',
  'open-frontier': 'kimi-k3-1-pro',
  'open-engineering': 'glm-5-3',
  multilingual: 'apertus-1-5',
  multimodal: 'gemini-4-neon',
  budget: 'deepseek-v4-1-flash'
};

export const advisorChoices = [
  { priority: 'knowledge-work', icon: 'KW', label: 'Knowledge work', detail: 'Best overall' },
  { priority: 'coding', icon: 'CD', label: 'Agentic coding', detail: 'Build and debug' },
  { priority: 'provenance', icon: 'PR', label: 'Training provenance', detail: 'Inspectable corpus' },
  { priority: 'open-frontier', icon: 'OF', label: 'Open frontier', detail: 'Top open weights' },
  { priority: 'open-engineering', icon: 'EN', label: 'Open engineering', detail: 'Open-weight coding' },
  { priority: 'multilingual', icon: 'ML', label: 'Multilingual', detail: 'Transparent data' },
  { priority: 'multimodal', icon: 'MM', label: 'Multimodal', detail: 'Long context' },
  { priority: 'budget', icon: '$', label: 'Budget', detail: 'Lowest cost, open weights' }
];

const routeBlurbs = {
  coding: 'Claude Fable 5.2 (Claude Code harness) is #1 on Scale’s SWE Atlas at 80.55% and #1 on SemiAnalysis’s GDPx software-engineering domain at 24.4% — both long-horizon, real-codebase evals, checked December 6, 2026. It trails on single-shot coding problems, though: on LiveBench coding (oossa.com), GPT-6.2 Astra leads at 91.9 versus Fable 5.2’s 79.2, also checked December 6, 2026. Fable 5.2’s edge looks like sustained agentic engineering work, not quick coding puzzles.',
  budget: 'DeepSeek V4.1 Flash is picked here for open weights and the lowest absolute cost, not top capability per dollar — it scores 32 on the Intelligence Index. If capability-per-dollar matters more than open weights: GPT-6.2 Sol scores 57 on the Intelligence Index for about $1.01 per task (Artificial Analysis, checked December 6, 2026), and leads on score-per-dollar among the strongest SemiAnalysis GDPx performers, scoring 11.5% for $9.22 a task versus GPT-6.2 Astra’s 19.3% for $46.76 (GDPx, checked December 6, 2026).'
};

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

const ROUNDUP_URL = 'https://claude.ai/code/artifact/ddc92c1b-75a1-4102-b889-b344aaa5d767';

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
        ${link(ROUNDUP_URL, 'See benchmarks')}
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
      <p>${routeBlurbs[priority] ?? result.bestFor}</p>
    </div>
    <div class="advisor-result__meta">
      <span class="${transparencyClasses[result.transparency]}">${result.transparency}</span>
      <span>AA score: <strong>${result.aaScore ?? 'not published'}</strong></span>
      ${link(result.primaryUrl, 'Review evidence')}
    </div>
  `;
}

if (typeof document !== 'undefined') {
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
