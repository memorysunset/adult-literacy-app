import { createStore as vuexCreateStore } from 'vuex'
import { initCharRecord, calculateNextReview, getTodayReviewList } from '../utils/spacedRepetition.js'

export function createStore() {
  return vuexCreateStore({
    state() {
      return {
        userInfo: null,
        learnedChars: [],
        reviewDue: [],
        totalStudyDays: 0,
        lastStudyDate: null,
        assessed: false,
        assessResults: null,
        settings: {
          fontSize: 2,
          autoPlayAudio: true,
          showPinyin: true,
          audioLang: 'mandarin',
          dailyReminder: false,
          reminderTime: '09:00'
        }
      }
    },
    getters: {
      learnedCount(state) {
        return state.learnedChars.length
      },
      reviewDueCount(state) {
        return getTodayReviewList(state.learnedChars).length
      },
      isAssessed(state) {
        return state.assessed
      },
      isLoggedIn(state) {
        return !!state.userInfo
      },
      getCharRecord(state) {
        return (charId) => {
          return state.learnedChars.find(c => c.id === charId)
        }
      }
    },
    mutations: {
      SET_USER_INFO(state, info) {
        state.userInfo = info
      },
      SET_LEARNED_CHARS(state, chars) {
        state.learnedChars = chars
      },
      ADD_LEARNED_CHAR(state, charRecord) {
        const index = state.learnedChars.findIndex(c => c.id === charRecord.id)
        if (index === -1) {
          state.learnedChars.push(charRecord)
        } else {
          state.learnedChars[index] = charRecord
        }
      },
      SET_REVIEW_DUE(state, list) {
        state.reviewDue = list
      },
      SET_ASSESSED(state, val) {
        state.assessed = val
      },
      SET_ASSESS_RESULTS(state, results) {
        state.assessResults = results
      },
      SET_STUDY_DAYS(state, days) {
        state.totalStudyDays = days
      },
      SET_LAST_STUDY_DATE(state, date) {
        state.lastStudyDate = date
      },
      SET_SETTINGS(state, settings) {
        state.settings = { ...state.settings, ...settings }
      },
      INCREMENT_STUDY_DAYS(state) {
        const today = new Date().toDateString()
        if (state.lastStudyDate !== today) {
          state.totalStudyDays++
          state.lastStudyDate = today
        }
      },
      CLEAR_PROGRESS(state) {
        state.learnedChars = []
        state.reviewDue = []
        state.totalStudyDays = 0
        state.lastStudyDate = null
        state.assessed = false
        state.assessResults = null
      }
    },
    actions: {
      saveProgress({ state }) {
        // 本地存储
        uni.setStorageSync('learnedChars', state.learnedChars)
        uni.setStorageSync('reviewDue', state.reviewDue)
        uni.setStorageSync('totalStudyDays', state.totalStudyDays)
        uni.setStorageSync('lastStudyDate', state.lastStudyDate)
        uni.setStorageSync('assessed', state.assessed)
        uni.setStorageSync('settings', state.settings)
      },
      loadProgress({ commit }) {
        // 从本地加载
        const learnedChars = uni.getStorageSync('learnedChars') || []
        const reviewDue = uni.getStorageSync('reviewDue') || []
        const totalStudyDays = uni.getStorageSync('totalStudyDays') || 0
        const lastStudyDate = uni.getStorageSync('lastStudyDate') || null
        const assessed = uni.getStorageSync('assessed') || false
        const settings = uni.getStorageSync('settings') || {}

        commit('SET_LEARNED_CHARS', learnedChars)
        commit('SET_REVIEW_DUE', reviewDue)
        commit('SET_STUDY_DAYS', totalStudyDays)
        commit('SET_LAST_STUDY_DATE', lastStudyDate)
        commit('SET_ASSESSED', assessed)
        commit('SET_SETTINGS', settings)
      },
      markCharLearned({ commit, dispatch, state }, { charId, quality }) {
        const existing = state.learnedChars.find(c => c.id === charId)
        let record

        if (existing) {
          record = calculateNextReview(existing, quality || 3)
        } else {
          record = initCharRecord(charId)
          if (quality !== undefined) {
            record = calculateNextReview(record, quality)
          }
        }

        commit('ADD_LEARNED_CHAR', record)
        commit('INCREMENT_STUDY_DAYS')
        dispatch('saveProgress')
      },
      resetProgress({ commit, dispatch }) {
        commit('CLEAR_PROGRESS')
        uni.removeStorageSync('learnedChars')
        uni.removeStorageSync('reviewDue')
        uni.removeStorageSync('totalStudyDays')
        uni.removeStorageSync('lastStudyDate')
        uni.removeStorageSync('assessed')
        uni.removeStorageSync('assessResults')
        dispatch('saveProgress')
      }
    }
  })
}
