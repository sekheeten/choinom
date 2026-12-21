// Minimal C API over libespeak-ng for the browser: synthesize a whole text
// synchronously into one sample buffer, and keep the word timings.
#include <emscripten/emscripten.h>
#include <espeak-ng/speak_lib.h>
#include <stdlib.h>
#include <string.h>

static short *samples;
static int sample_count, sample_capacity;
static int *words; // triples: text_position, length, audio_position_ms
static int word_count, word_capacity;
static int out_of_memory;

static int grow(void **buffer, int *capacity, int needed, size_t item_size) {
	if (needed <= *capacity) return 1;
	int next = *capacity ? *capacity : 4096;
	while (next < needed) next *= 2;
	void *resized = realloc(*buffer, (size_t)next * item_size);
	if (!resized) return 0;
	*buffer = resized;
	*capacity = next;
	return 1;
}

static int on_synth(short *wav, int count, espeak_EVENT *events) {
	if (wav && count > 0) {
		if (!grow((void **)&samples, &sample_capacity, sample_count + count, sizeof(short))) {
			out_of_memory = 1;
			return 1; // abort synthesis
		}
		memcpy(samples + sample_count, wav, (size_t)count * sizeof(short));
		sample_count += count;
	}
	for (; events && events->type != espeakEVENT_LIST_TERMINATED; events++) {
		if (events->type != espeakEVENT_WORD) continue;
		if (!grow((void **)&words, &word_capacity, (word_count + 1) * 3, sizeof(int))) {
			out_of_memory = 1;
			return 1;
		}
		words[word_count * 3] = events->text_position;
		words[word_count * 3 + 1] = events->length;
		words[word_count * 3 + 2] = events->audio_position;
		word_count++;
	}
	return 0;
}

EMSCRIPTEN_KEEPALIVE int choinom_init(void) {
	int rate = espeak_Initialize(AUDIO_OUTPUT_SYNCHRONOUS, 0, "/", espeakINITIALIZE_DONT_EXIT);
	if (rate <= 0) return -1;
	espeak_SetSynthCallback(on_synth);
	return rate;
}

// Returns the number of samples, or a negative espeak error / -100 when out of memory.
EMSCRIPTEN_KEEPALIVE int choinom_synth(const char *utf8, const char *voice, int rate, int pitch) {
	sample_count = 0;
	word_count = 0;
	out_of_memory = 0;
	espeak_ERROR err = espeak_SetVoiceByName(voice);
	if (err != EE_OK) return -(int)err - 1;
	espeak_SetParameter(espeakRATE, rate, 0);
	espeak_SetParameter(espeakPITCH, pitch, 0);
	err = espeak_Synth(utf8, strlen(utf8) + 1, 0, POS_CHARACTER, 0, espeakCHARS_UTF8, NULL, NULL);
	if (err != EE_OK) return -(int)err - 1;
	espeak_Synchronize();
	if (out_of_memory) return -100;
	return sample_count;
}

EMSCRIPTEN_KEEPALIVE const short *choinom_samples(void) { return samples; }
EMSCRIPTEN_KEEPALIVE int choinom_word_count(void) { return word_count; }
EMSCRIPTEN_KEEPALIVE const int *choinom_words(void) { return words; }
