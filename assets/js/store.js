/* LaravelQuest — postęp i preferencje w localStorage */
(function (global) {
    'use strict';

    var LQ = global.LARAVELQUEST = global.LARAVELQUEST || {};
    var KEY = 'laravelquest:v1';

    var state = {
        completed: {},
        checks: {},
        theme: 'light',
        lastLesson: null
    };

    function load() {
        try {
            var raw = localStorage.getItem(KEY);
            if (!raw) return;
            var saved = JSON.parse(raw);
            if (saved && typeof saved === 'object') {
                state.completed = saved.completed && typeof saved.completed === 'object' ? saved.completed : {};
                state.checks = saved.checks && typeof saved.checks === 'object' ? saved.checks : {};
                state.theme = saved.theme === 'dark' ? 'dark' : 'light';
                state.lastLesson = typeof saved.lastLesson === 'string' ? saved.lastLesson : null;
            }
        } catch (error) {
            /* uszkodzone dane — start od zera */
        }
    }

    function save() {
        try {
            localStorage.setItem(KEY, JSON.stringify(state));
        } catch (error) {
            /* tryb prywatny lub pełny storage — działamy dalej bez zapisu */
        }
    }

    function notify() {
        document.dispatchEvent(new CustomEvent('lq:change'));
    }

    function applyTheme() {
        document.documentElement.setAttribute('data-theme', state.theme);
        var meta = document.querySelector('meta[name="color-scheme"]');
        if (meta) meta.setAttribute('content', state.theme === 'dark' ? 'dark light' : 'light dark');
        var color = document.querySelector('meta[name="theme-color"]');
        if (color) color.setAttribute('content', state.theme === 'dark' ? '#17120d' : '#fbf7ee');
    }

    var Store = {
        init: function () {
            load();
            applyTheme();
        },

        isComplete: function (id) {
            return Boolean(state.completed[id]);
        },

        toggleComplete: function (id) {
            if (state.completed[id]) {
                delete state.completed[id];
            } else {
                state.completed[id] = new Date().toISOString();
            }
            save();
            notify();
            return this.isComplete(id);
        },

        complete: function (id) {
            if (!state.completed[id]) {
                state.completed[id] = new Date().toISOString();
                save();
                notify();
            }
        },

        completedCount: function () {
            return Object.keys(state.completed).length;
        },

        moduleDone: function (moduleId) {
            return LQ.lessonsIn(moduleId).filter(function (lesson) {
                return Boolean(state.completed[lesson.id]);
            }).length;
        },

        minutesDone: function () {
            var self = this;
            return LQ.lessons.reduce(function (sum, lesson) {
                return sum + (self.isComplete(lesson.id) ? (lesson.minutes || 0) : 0);
            }, 0);
        },

        nextLesson: function () {
            for (var i = 0; i < LQ.lessons.length; i += 1) {
                if (!state.completed[LQ.lessons[i].id]) return LQ.lessons[i];
            }
            return LQ.lessons[0] || null;
        },

        lastLesson: function () {
            return state.lastLesson ? LQ.findLesson(state.lastLesson) : null;
        },

        setLastLesson: function (id) {
            if (!id) return;
            state.lastLesson = id;
            save();
        },

        checksFor: function (lessonId) {
            return Array.isArray(state.checks[lessonId]) ? state.checks[lessonId] : [];
        },

        setCheck: function (lessonId, index, checked) {
            if (!Array.isArray(state.checks[lessonId])) state.checks[lessonId] = [];
            state.checks[lessonId][index] = Boolean(checked);
            save();
        },

        getTheme: function () {
            return state.theme;
        },

        toggleTheme: function () {
            state.theme = state.theme === 'dark' ? 'light' : 'dark';
            applyTheme();
            save();
            return state.theme;
        },

        reset: function () {
            state.completed = {};
            state.checks = {};
            state.lastLesson = null;
            save();
            notify();
        },

        exportJson: function () {
            return JSON.stringify(state, null, 2);
        },

        stats: function () {
            var total = LQ.lessons.length;
            var done = this.completedCount();
            var minutes = LQ.totalMinutes();
            var minutesDone = this.minutesDone();
            return {
                total: total,
                done: done,
                percent: total ? Math.round((done / total) * 100) : 0,
                minutes: minutes,
                minutesDone: minutesDone,
                remaining: Math.max(0, minutes - minutesDone)
            };
        }
    };

    LQ.Store = Store;
})(window);
