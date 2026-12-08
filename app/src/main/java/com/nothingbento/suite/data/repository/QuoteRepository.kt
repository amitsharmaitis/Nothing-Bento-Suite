package com.nothingbento.suite.data.repository

import com.nothingbento.suite.data.model.Quote
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.map

class QuoteRepository(private val preferencesRepository: LauncherPreferencesRepository) {

    val quotes: List<Quote> = listOf(
        Quote("binary", "There are 10 kinds of people. Those who know binary and those who don’t.", "Folk CS"),
        Quote("simplicity", "Simplicity is prerequisite for reliability.", "Edsger W. Dijkstra"),
        Quote("design", "Good design is as little design as possible.", "Dieter Rams"),
        Quote("code", "Talk is cheap. Show me the code.", "Linus Torvalds"),
        Quote("read", "Programs must be written for people to read, and only incidentally for machines to execute.", "Harold Abelson"),
        Quote("hardware", "People who are really serious about software should make their own hardware.", "Alan Kay"),
        Quote("perfection", "Perfection is achieved not when there is nothing more to add, but when there is nothing left to take away.", "Antoine de Saint-Exupery"),
    )

    val currentQuote: Flow<Quote> = preferencesRepository.quoteIndex.map { index ->
        quotes[index.mod(quotes.size)]
    }

    suspend fun cycleNextQuote(): Quote {
        val current = preferencesRepository.quoteIndex.first()
        val next = (current + 1) % quotes.size
        preferencesRepository.setQuoteIndex(next)
        return quotes[next]
    }
}
