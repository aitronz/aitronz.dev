---
title: "Applio: AI voice conversion"
tag: "Open source · contributor"
description: "Between August 2023 and July 2024 I made 493 commits to Applio, an RVC voice-conversion tool with 4.1k stars: Voice Blender, plugins, installers, TTS, and training tools."
stack: ["Python", "Gradio", "PyTorch", "RVC"]
live: "https://applio.org"
repo: "https://github.com/IAHispano/Applio"
year: "2023-2024"
stats:
  - value: "493"
    label: "commits"
  - value: "4.1k"
    label: "stars"
  - value: "650"
    label: "forks"
cover: "waveform"
banner:
  src: "/applio-banner.png"
  alt: "Applio wordmark centered on a dark grid background"
featured: true
---

Applio converts one voice into another. It started as a fork of Retrieval-based Voice Conversion (RVC) and grew into a Gradio app with installers, a CLI, and a plugin system. I started contributing two weeks after the repository went public, in August 2023, and kept at it until July 2024.

I made 493 commits during that time, most of them straight to `main`. I built the Voice Blender tab and plugin installer, wrote the first Windows installer and manager menu, and worked on training, model management, downloads, and the failures that only showed up on real machines.

Applio is a team project, and this page covers only the parts I worked on. Some changes build on earlier contributions; the links show the commits I landed. Hover over, focus, or tap a feature name to see them.

September 2023 was my busiest month, with 82 commits. February 2024 followed with 73, most of them app features.

## How I got in

My first PR added a YouTube track separator: paste a URL, download the audio, split vocals from instrumental so the vocal stem could go into RVC. The patch touched four files and added 295 lines. It merged the same day.

The next PR fixed a bug when two songs were downloaded at once. That one added 12 lines. Both did one job and had a result I could describe in a sentence, which is still the shape I aim for.

## What I built

My work touched most of the app. I added some new features, but most of my time went into making existing tabs work on real machines.

### Voice Blender

<span class="commit-ref" role="button" tabindex="0" data-title="Voice Blender" data-commits="b1eb9cf|Add Voice Blender tab">Voice Blender</span> takes two compatible `.pth` models and a ratio from 0 to 1, then saves a third model. The fusion function I found ignored the ratio: it multiplied the first model by 1 and the second by 0, so every blend saved the first model. I rewrote it to weight both models, keep the config (including the sample rate), f0 flag, and version metadata, and handle models with different speaker counts. Applio needs that metadata to load the result.

The tab uses the same drop zones and path boxes as inference. Choose two files, name the output, set the ratio, and press Fusion. I added the tab in February 2024. A follow-up fixed the <span class="commit-ref" role="button" tabindex="0" data-title="Voice Blender return path" data-commits="ef06b62|Fix model fusion">return path</span> so the tab could show the saved file and a message.

### Plugins

The <span class="commit-ref" role="button" tabindex="0" data-title="Plugin system" data-commits="923a4fa|Add plugin support">plugin system</span> started as a zip installer. Drop a `plugin.zip`, extract it into `tabs/plugins/installed`, run its `requirements.txt` if it has one, and restart Applio. I built the tab and the installer, then added the <span class="commit-ref" role="button" tabindex="0" data-title="Plugin auto-restart" data-commits="25f5e81|Auto restart on plugin install">auto-restart</span> so a new plugin appears without closing the terminal by hand.

It was not a sandbox. A plugin runs Python in Applio's environment, so installing one is closer to installing a package than loading a browser extension. The docs now say that in plain language, and they are right to.

### Training on real hardware

Training was the part that broke most often. I added a <span class="commit-ref" role="button" tabindex="0" data-title="Dataset creator" data-commits="94d62c7|Add dataset creator">dataset creator</span> to make a named folder and move an uploaded audio file into it, a <span class="commit-ref" role="button" tabindex="0" data-title="Model selector" data-commits="280d283|Add training model selector">model dropdown</span> listing existing experiments, and a <span class="commit-ref" role="button" tabindex="0" data-title="Pretrained toggle" data-commits="4ccaeb3|Add pretrained toggle">pretrained toggle</span> that hides custom pretrain settings when it is off. I also added a <span class="commit-ref" role="button" tabindex="0" data-title="Fake GPU switch" data-commits="1f3d754|Add fake GPU option">fake GPU switch</span>. When Applio cannot see CUDA, the Train tab explains why training is unavailable and points to Settings. The switch still lets people open the tab for testing.

The <span class="commit-ref" role="button" tabindex="0" data-title="Stop training" data-commits="d1c6afb|Fix stop training button">stop button</span> let users cancel a run. It only worked reliably after the trainer began writing its process IDs to a file and the restart handler killed them before relaunching.

I also worked on less visible training problems. [PR #451](https://github.com/IAHispano/Applio/pull/451) restored per-epoch progress output, added a dataset cache for GPU runs, and added CPU core settings for preprocessing and feature extraction. It moved the training settings into an Advanced Settings panel. The diff covered 7 files, with 209 additions and 130 deletions. The PR merged the same day.

### Pitch and autotune

I added two <span class="commit-ref" role="button" tabindex="0" data-title="Pitch extractors" data-commits="1bc09d4|Add RMVPE+, FCPE, and hybrid">pitch extractors</span>, RMVPE+ and FCPE, plus a hybrid mode that runs two or three extractors and takes the median pitch for each frame. I also added <span class="commit-ref" role="button" tabindex="0" data-title="Autotune" data-commits="12c05df|Add autotune">autotune</span>. It snaps each detected pitch to the nearest note on a chromatic scale before conversion. That is simple quantization rather than scale-aware tuning, but it fit the pipeline.

The inference tab exposes the extractors, and autotune is available in inference and TTS. A later pass exposed the <span class="commit-ref" role="button" tabindex="0" data-title="RMVPE hop length" data-commits="811943f|Add hop length to RMVPE and move predictors">RMVPE hop length</span> and moved the F0 predictors into one folder.

### Downloads and stems

The first PR added a download-and-separate feature, and I returned to that part of the app several times. In October 2023, I replaced `yt_dlp` with the <span class="commit-ref" role="button" tabindex="0" data-title="Cobalt API" data-commits="e8dab1b|Add cobalt API integration">cobalt API</span>. The tab could then take a URL from any service cobalt supports, download the audio, and pass it to the separator. That removed a local YouTube extractor from the install and made the same workflow work with more sites.

I also wired <span class="commit-ref" role="button" tabindex="0" data-title="Demucs" data-commits="aa2f67e|Add Demucs;ae75ccc|Update Demucs model list">Demucs</span> into the separator menu and trimmed its model list to the checkpoints that loaded. Later I added a <span class="commit-ref" role="button" tabindex="0" data-title="Split audio" data-commits="5576bcc|Add split audio for batch">Split Audio</span> checkbox to batch inference, so long files could be cut before conversion.

### Text to speech and audio tools

Text to Speech already had a text box and voice picker. I added a <span class="commit-ref" role="button" tabindex="0" data-title="TTS text file" data-commits="6d8882b|Add TXT file support for TTS">.txt upload</span> that fills the box and clears the file input after reading, followed by a <span class="commit-ref" role="button" tabindex="0" data-title="TTS speed" data-commits="16ebce3|Add TTS speed">speed slider</span> that passes a rate from -100 to +100 percent to edge-tts.

I added an <span class="commit-ref" role="button" tabindex="0" data-title="Audio upscaler" data-commits="d674bdf|Add audio upscaler">upscale checkbox</span> to inference and TTS. It runs `audio_upscaler` on the output. I also moved the <span class="commit-ref" role="button" tabindex="0" data-title="Audio analyzer" data-commits="cbe1a99|Improve audio analyzer">audio analyzer</span> into `rvc/lib/tools/analyzer.py`. It reports sample rate, duration, and channels, and plots the spectrogram, waveform, and spectral features in three panels.

### The installer and the manager

I wrote the <span class="commit-ref" role="button" tabindex="0" data-title="First Windows installer" data-commits="881a64a|Add install_Applio.bat">first Windows installer</span> in August 2023. Later, I split it into an installer and a <span class="commit-ref" role="button" tabindex="0" data-title="Manager menu" data-commits="35e15d4|Add manager menu">manager menu</span> for reinstalling, updating, and downloading runtimes. The early installer downloaded every pretrained file on each run. I replaced that with a <span class="commit-ref" role="button" tabindex="0" data-title="Model fetcher" data-commits="9bbb582|Add model fetcher">model fetcher</span> that checked what was already on disk and fetched only the missing pretraineds, UVR5 weights, ffmpeg, HuBERT, RMVPE, and torchcrepe.

The <span class="commit-ref" role="button" tabindex="0" data-title="Manager" data-commits="e3393a5|Big manager update;311b393|Add DirectML runtime;28f1096|Simplify MinGit;1704dab|Add conda option;4fda688|Add admin check">manager</span> ended up handling the messy parts: reinstalling, updating, dependencies, runtimes, TensorBoard, and conda. I added DirectML support for AMD and Intel GPUs, a MinGit fallback for machines without Git, a conda option, and an admin check.

In December I <span class="commit-ref" role="button" tabindex="0" data-title="Installer rewrite" data-commits="dbcfa89|Add new installer files;e113a04|Update installer;6c13bcd|Fix fairseq build tools">rewrote the installer</span> to bootstrap Git, download a prebuilt fairseq environment, and create the conda env, so users did not need Visual Studio Build Tools.

### Models and export

The Download tab grew into a model manager. I added a <span class="commit-ref" role="button" tabindex="0" data-title="Model search" data-commits="2ac6439|Add model search">search box</span> that queried the public model catalogue and returned each model's name, link, epoch count, and type. A <span class="commit-ref" role="button" tabindex="0" data-title="Pretrained downloader" data-commits="a9132c0|Add pretrained downloader">pretrained downloader</span> read the pretrain manifest and fetched the generator and discriminator for a selected model and sample rate.

The Train tab got an <span class="commit-ref" role="button" tabindex="0" data-title="Model export" data-commits="81e400d|Add model export">export panel</span> for the selected `.pth` and `.index`, with a Colab path that copied both to Google Drive. I also added the experiment name to the <span class="commit-ref" role="button" tabindex="0" data-title="Index matching" data-commits="8c5698a|Fix index matching and add model name">index filename</span> and matched indexes to models by name in inference and TTS.

### Settings, the server, and the CLI

<span class="commit-ref" role="button" tabindex="0" data-title="Config file" data-commits="672b7f2|Add config.json and settings">Settings</span> moved into `assets/config.json`, which stores the theme, language override, Discord presence, plugins, and version. The fake GPU and Flask server flags were added later. I set Applio's <span class="commit-ref" role="button" tabindex="0" data-title="Theme" data-commits="4e5b6aa|Add black theme;e93ce69|Set default theme;cb1357d|Add missing themes">black theme</span> as the default and cleaned up the theme list. I added a <span class="commit-ref" role="button" tabindex="0" data-title="Language override" data-commits="16f4a18|Add language override">language override</span> for people whose system locale differed from their preference, and a <span class="commit-ref" role="button" tabindex="0" data-title="Version checker" data-commits="94adee1|Add version checker">version checker</span> that compared the local version with the latest GitHub release.

The <span class="commit-ref" role="button" tabindex="0" data-title="Flask server" data-commits="30966ad|Add model download server;7d5a84b|Add Flask server integration">Flask server</span> accepted a model URL and normalized downloads from Google Drive, HuggingFace, MEGA, MediaFire, and Discord. Later it became an optional applio.org integration in Settings.

The <span class="commit-ref" role="button" tabindex="0" data-title="Prerequisite downloader" data-commits="f13dfe4|Add CLI flags and prerequisite choices">prerequisite downloader</span> used to fetch everything at once. I split it into flags so a user can download only v1 pretraineds, only v2 pretraineds, only the models, or only the Windows executables. The same commit added <span class="commit-ref" role="button" tabindex="0" data-title="Export formats and hashes" data-commits="f13dfe4|Add export formats and hashing">export formats</span> (WAV, MP3, FLAC, OGG, M4A) and the model metadata: epoch, step, creation date, and a SHA-256 hash. The model information screen reads those fields back, so two checkpoints from different runs are no longer indistinguishable.

The app already had an i18n system. As I worked on the interface, I added <span class="commit-ref" role="button" tabindex="0" data-title="Translation keys" data-commits="1635360d|Add translation keys">English and Spanish keys</span> so those changes were available in both languages.

### Cutting the subprocess calls

One change was not a feature. Inference, TTS, model downloads, and prerequisite downloads were launched as `python` subprocesses. Each call started a new interpreter and re-imported the model stack. I replaced those calls with <span class="commit-ref" role="button" tabindex="0" data-title="In-process pipeline" data-commits="25d6b18|Optimize inference and downloads">in-process functions</span>, which removed that startup cost from every conversion and download. The commit touched six files, added 266 lines, and deleted 344. The commit message called the subprocess path twice as slow. I did not benchmark it after the change, but the shape was obviously wrong: the app was already running the code it needed.

### Small fixes

A few smaller fixes are worth mentioning. The <span class="commit-ref" role="button" tabindex="0" data-title="Overtraining detector" data-commits="7129a44|Fix overtraining always on">overtraining detector</span> was stuck on, so I fixed the epoch logic that stopped it. The default <span class="commit-ref" role="button" tabindex="0" data-title="ContentVec default" data-commits="1ee8855|Default ContentVec;13b223c|Add more default HuBERTs">ContentVec entry</span> pointed to `hubert_base.pt`; I changed it to `contentvec_base.pt` and added Japanese and Chinese HuBERT options for models trained with them.

Python 3.11 broke on the pinned <span class="commit-ref" role="button" tabindex="0" data-title="Numba" data-commits="9337589|Fix Python 3.11 support">numba</span>, so I bumped it to 0.57.0. Crepe on Apple Silicon needed <span class="commit-ref" role="button" tabindex="0" data-title="Torchcrepe" data-commits="638bfd8|Fix MPS on Crepe">torchcrepe 0.0.23</span>. The <span class="commit-ref" role="button" tabindex="0" data-title="HTTP logs" data-commits="e4e294c|Fix httpx log spam;da66e62|Fix httpx log spam again">httpx and requests logs</span> were drowning the app's own output.

When PyTorch changed <span class="commit-ref" role="button" tabindex="0" data-title="Weight normalization" data-commits="a0c6e28|Fix retraining and UI;d3ccbbe|Support newer PyTorch">weight normalization</span>, I added a conversion for old checkpoints so the app could load both formats. On Colab, the <span class="commit-ref" role="button" tabindex="0" data-title="Colab drive check" data-commits="a56e823|Fix Google Colab">Windows drive check</span> could crash on non-Windows systems. The <span class="commit-ref" role="button" tabindex="0" data-title="Plugin Colab fix" data-commits="7053045|Fix plugin installer on Colab">plugin installer</span> needed a path fix, and the <span class="commit-ref" role="button" tabindex="0" data-title="Colab links" data-commits="982cd03|Fix Colab download links">KLM links</span> in the notebook had gone stale.

The screenshots below are from Applio's docs. Some show the current desktop app, not the Gradio build I worked on. The Voice Blender, Training, plugin installer, and Text to Speech tabs are the ones I touched.

<div class="shot-grid">
  <figure>
    <img src="/applio/voice-blender.webp" alt="Applio Voice Blender with two model drop zones, a blend ratio slider, and export controls" width="1440" height="960" loading="lazy" />
    <figcaption>Voice Blender in the current desktop app. The tab takes two models and a ratio, then writes a third. Screenshot from Applio's docs.</figcaption>
  </figure>
  <figure>
    <img src="/applio/training.webp" alt="Applio Training tab with model settings, dataset path, and preprocessing controls" width="1440" height="960" loading="lazy" />
    <figcaption>Training in the current desktop app. Dataset creation, model selection, GPU caching, and progress output all live here. Screenshot from Applio's docs.</figcaption>
  </figure>
</div>

<figure class="shot-wide">
  <img src="/applio/plugin-installer.png" alt="Applio Plugins tab with a zip file drop zone for installing plugins" width="923" height="282" loading="lazy" />
  <figcaption>The plugin installer in the Gradio app, shown in Spanish. Screenshot from Applio's docs.</figcaption>
</figure>

<figure class="shot-wide">
  <img src="/applio/tts.webp" alt="Applio Text to Speech tab with a voice model picker, TTS voice, speed slider, and text input" width="1440" height="960" loading="lazy" />
  <figcaption>Text to Speech in the current desktop app. The Gradio tab I worked on had a text box; I added the .txt upload and speed control. Screenshot from Applio's docs.</figcaption>
</figure>

## What it taught me

Applio is the largest open-source codebase I've worked in. I came away with five habits:

- Read the whole path before changing a function. Voice Blender involved the fusion math, checkpoint metadata, the CLI entry point, and the tab. Changing only the slider would have saved a file the app could not load.
- Reproduce the bug in the environment where it happens. Training failed differently on Windows, Colab, and CPU-only machines. The tracebacks often looked similar, but the causes were different.
- Keep diffs small enough for a reviewer to follow. Changes that are easy to hold in your head are easier to review; unrelated edits make that harder.
- Avoid work the app can already do. Inference and downloads started a second Python interpreter even though the app could run those functions in-process. The commit message called the old path twice as slow. I didn't benchmark it, but the extra startup and imports made the design hard to justify.
- Treat the installer, error messages, and translations as product code. A clear warning before a long training run can save someone time.

Since then, a PyTorch traceback hasn't stopped me, and a repository with 4,000 stars feels like somewhere I can contribute.

## Where it is now

Applio is still maintained. Its README says updates now focus mostly on security and dependencies. The project has 4.1k stars, 650 forks, and an MIT license. It now has a desktop app alongside the Gradio interface, and the docs still cover Voice Blender and plugins.

Voice Blender and the plugin system are still in the app. The installer has changed since I worked on it, but it still has to get a complex Python stack running on someone else's machine.

I stopped contributing in July 2024, after 493 commits.

## Selected links

- [PR #6: YouTube track separator](https://github.com/IAHispano/Applio/pull/6)
- [PR #7: two-song download fix](https://github.com/IAHispano/Applio/pull/7)
- [PR #451: training fixes](https://github.com/IAHispano/Applio/pull/451)
- [Voice Blender docs](https://docs.applio.org/getting-started/voice-blender/)
- [Plugin docs](https://docs.applio.org/getting-started/plugins/)
- [CLI reference](https://docs.applio.org/reference/cli/)
- [Applio desktop app](https://github.com/IAHispano/Applio-App)
