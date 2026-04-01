<template>
  <div class="bgm-player fixed bottom-0 left-0 right-0 text-white py-4">
    <div class="container mx-auto px-4">
      <div class="flex items-center justify-between space-x-4">
        <!-- 播放控制 -->
        <div class="flex items-center space-x-4">
          <button
            @click="togglePlay"
            class="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center hover:bg-opacity-30 transition"
          >
            <span v-if="isPlaying" class="text-2xl">⏸</span>
            <span v-else class="text-2xl">▶</span>
          </button>
          
          <div class="text-sm">
            <div class="font-semibold">🎵 背景音乐</div>
            <div class="text-blue-200 text-xs">
              {{ currentTime }} / {{ duration }}
            </div>
          </div>
        </div>

        <!-- 进度条 -->
        <div class="flex-1 mx-4">
          <input
            type="range"
            min="0"
            :max="durationSeconds"
            :value="currentTimeSeconds"
            @input="seek"
            class="w-full h-2 bg-white bg-opacity-30 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        <!-- 音量控制 -->
        <div class="flex items-center space-x-2">
          <span class="text-lg">🔊</span>
          <input
            type="range"
            min="0"
            max="100"
            :value="volume"
            @input="setVolume"
            class="w-24 h-2 bg-white bg-opacity-30 rounded-lg appearance-none cursor-pointer"
          />
        </div>
      </div>
    </div>

    <audio
      ref="audioRef"
      :src="src"
      @timeupdate="onTimeUpdate"
      @loadedmetadata="onLoadedMetadata"
      @ended="onEnded"
    ></audio>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  src: {
    type: String,
    required: true
  }
})

const audioRef = ref(null)
const isPlaying = ref(false)
const currentTime = ref('00:00')
const duration = ref('00:00')
const volume = ref(80)

const currentTimeSeconds = computed(() => {
  if (!audioRef.value) return 0
  return Math.floor(audioRef.value.currentTime)
})

const durationSeconds = computed(() => {
  if (!audioRef.value) return 0
  return Math.floor(audioRef.value.duration) || 0
})

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

const togglePlay = () => {
  if (!audioRef.value) return
  
  if (isPlaying.value) {
    audioRef.value.pause()
  } else {
    audioRef.value.play().catch(err => {
      console.error('播放失败:', err)
    })
  }
  isPlaying.value = !isPlaying.value
}

const onTimeUpdate = () => {
  if (audioRef.value) {
    currentTime.value = formatTime(audioRef.value.currentTime)
  }
}

const onLoadedMetadata = () => {
  if (audioRef.value) {
    duration.value = formatTime(audioRef.value.duration)
    audioRef.value.volume = volume.value / 100
    // 尝试自动播放
    audioRef.value.play().then(() => {
      isPlaying.value = true
    }).catch(err => {
      console.log('自动播放被阻止，需要手动点击播放')
      isPlaying.value = false
    })
  }
}

const onEnded = () => {
  isPlaying.value = false
  currentTime.value = '00:00'
}

const seek = (e) => {
  if (audioRef.value) {
    audioRef.value.currentTime = e.target.value
  }
}

const setVolume = (e) => {
  volume.value = e.target.value
  if (audioRef.value) {
    audioRef.value.volume = volume.value / 100
  }
}

onMounted(() => {
  // 初始化音量
  volume.value = parseInt(localStorage.getItem('bgmVolume') || '80')
})

onUnmounted(() => {
  if (audioRef.value) {
    audioRef.value.pause()
  }
})
</script>

<style scoped>
input[type="range"]::-webkit-slider-thumb {
  appearance: none;
  width: 16px;
  height: 16px;
  background: white;
  border-radius: 50%;
  cursor: pointer;
}

input[type="range"]::-moz-range-thumb {
  width: 16px;
  height: 16px;
  background: white;
  border-radius: 50%;
  cursor: pointer;
  border: none;
}
</style>
