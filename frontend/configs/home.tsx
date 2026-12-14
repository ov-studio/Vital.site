import * as config_site from '@/configs/site';
import * as lucide      from 'lucide-react';
import * as fa          from 'react-icons/fa6';

export const HeroReel = 'PLT234MFVktHs';

export const Platforms = config_site.info.platforms.map(({ id, label, status }) => ({
  id,
  label,
  status,
  soon: status === 'pending',
  icon: ({
    windows: fa.FaWindows,
    linux:   fa.FaLinux,
    macos:   fa.FaApple,
    android: fa.FaAndroid,
    ios:     fa.FaApple,
    web:     fa.FaGlobe
  } satisfies Record<config_site.PlatformId, React.ComponentType<{ className?: string }>>)[id]
}));

export const Features = [
  {
    label: 'Sandbox',
    desc:  'Runtime backbone of client and server — per-resource Lua environments, dependency-aware resource lifecycle, hash-verified asset streaming, cross-resource exports, and a built-in console.',
    showcase: {
      title: 'Sandbox',
      desc:  'Per-resource Lua environments with hash-verified asset streaming.',
      image: '/showcase/features/sandbox.png'
    }
  },
  {
    label: 'Core',
    desc:  'Full programmatic control of every scene entity and surface — database, model with automatic mesh LODs, webview, canvas, font, image, svg, rendertarget, shader, camera, display, discord, and performance monitors.',
    showcase: {
      title: 'Core',
      desc:  'Models, webviews, shaders and cameras under full script control.',
      image: '/showcase/features/core.png'
    }
  },
  {
    label: 'Utility',
    desc:  'All primitives a runtime script needs — math, string, table, easing, crypto, timer, thread, promise, http, file, shrinker, input, and a priority-ordered event system.',
    showcase: {
      title: 'Utility',
      desc:  'Threads, promises, http and a priority-ordered event system.',
      image: '/showcase/features/utility.png'
    }
  },
  {
    label: 'Graphics',
    desc:  'Full visual pipeline control from Lua — physically-based sky, global illumination (SDFGI), SSAO/GTAO/SSR/SSIL, glow, volumetric fog, antialiasing, shadow quality, color grading, lighting, GPU particles, and ribbon trails.',
    showcase: {
      title: 'Dynamic Sky',
      desc:  'By @ov-anisa — a living sky with real moon phases, god rays and 14 weather presets.',
      image: '/showcase/features/dynamic_sky.png'
    }
  },
  {
    label: 'Physics',
    desc:  'Full Godot physics surface from Lua — rigid, static, character, animatable and vehicle bodies, raycasts, shapecasts, collision queries, trigger areas, up to 65,535 isolated virtual dimensions with up to 65,535 interiors each, and collision and wheel debug visualizers.',
    showcase: {
      title: 'Physics',
      desc:  'Rigid, character and vehicle bodies across isolated dimensions and interiors.',
      image: '/showcase/features/physics.png'
    }
  },
  {
    label: 'Audio',
    desc:  'Complete audio control from Lua — stereo and positional 3D playback, per-voice effect chains (reverb, EQ, compression, filters), and multi-format streaming.',
    showcase: {
      title: 'Audio',
      desc:  'Positional 3D playback with per-voice reverb, EQ and filters.',
      image: '/showcase/features/audio.png'
    }
  },
  {
    label: 'Network',
    desc:  'Full multiplayer stack — ENet UDP transport with live RTT and packet-loss stats, packet-batched replication with client interpolation and late-join sync, and automatic physics body and dimension sync.',
    showcase: {
      title: 'Network',
      desc:  'ENet replication with client interpolation and late-join sync.',
      image: '/showcase/features/network.png'
    }
  }
];

export const Ethos = [
  {
    title: 'Open Source',
    desc:  'No licensing fees, no royalties, no strings attached. Every line of code is yours to inspect, fork, and build on. What you create belongs to you — completely and unconditionally.',
    icon:  <lucide.Star {...config_site.info.lucide}/>
  },
  {
    title: 'Zero Monetization Limits',
    desc:  'No platform cuts, no revenue gates, no forced subscription tiers. Ship free or charge what you want — every dollar goes to you, with no conditions attached.',
    icon:  <lucide.BadgeCheck {...config_site.info.lucide}/>
  },
  {
    title: 'Full Runtime Scripting',
    desc:  'Core, utility, graphics, physics, audio, network — one unified Lua API controlling every layer of the engine at runtime. No recompile cycles, no editor lock-in.',
    icon:  <lucide.Terminal {...config_site.info.lucide}/>
  },
  {
    title: 'Isolated Lua Sandbox',
    desc:  'Per-resource Lua environments with zero access to host internals. Safe for user scripting, modding, and untrusted plugins — each resource runs fully contained.',
    icon:  <lucide.Puzzle {...config_site.info.lucide}/>
  },
  {
    title: 'Multiplayer Native',
    desc:  'ENet based custom replication layer with built-in physics body sync, and Lua-level network events built in from the ground up. Multiplayer is a first-class citizen, not an afterthought.',
    icon:  <lucide.Cable {...config_site.info.lucide}/>
  },
  {
    title: 'Performance First',
    desc:  'C++17 core with a Lua scripting layer running %s faster than GDScript. No interpreter bottlenecks, no bloat — maximum throughput at every layer of the stack.',
    icon:  <lucide.CircleGauge {...config_site.info.lucide}/>
  }
];

