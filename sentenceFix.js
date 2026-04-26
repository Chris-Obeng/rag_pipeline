import {RunnableSequence, RunnablePassthrough} from "@langchain/core/runnables";
import {PromptTemplate} from "@langchain/core/prompts";
import {ChatCohere} from "@langchain/cohere";
import {StringOutputParser} from "@langchain/core/output_parsers";
import 'dotenv/config'


try {
    const cohereApiKey = process.env.COHERE_API_KEY;
    const llm = new ChatCohere({
        apiKey: process.env.COHERE_API_KEY,
        model: "command-r-plus-08-2024"
    })
    const punctuationTemplate = 'Here is a user input, fix only the punctuation, do not fix grammar: {sentence}'
    const punctuationPrompt = PromptTemplate.fromTemplate(punctuationTemplate)
    const grammarTemplate = 'Here is a user input fix on the grammar issue only: {punctuatedSentence}'
    const grammarPrompt = PromptTemplate.fromTemplate(grammarTemplate)
    const translationTemplate = 'Here is a user input translate it to {language}. user sentence: {grammaticallyCorrectedSentence}. translation: '
    const translationPrompt = PromptTemplate.fromTemplate(translationTemplate)


    const punctuationChain = RunnableSequence.from([
        punctuationPrompt,
        llm,
        new StringOutputParser(),
    ])
    const grammarChain = RunnableSequence.from([
        grammarPrompt,
        llm,
        new StringOutputParser()
    ])
    const translationChain = RunnableSequence.from([
        translationPrompt,
        llm,
        new StringOutputParser()
    ])
    const chain = RunnableSequence.from([
        {
            punctuatedSentence: punctuationChain,
            original_input: new RunnablePassthrough()
        },
        {
            grammaticallyCorrectedSentence: grammarChain,
            language: (original_input) => original_input.original_input.language
        },
        translationChain
    ])

    const res = await chain.invoke({sentence: "i dont liked mondays", language: "Russian"})
    console.log(res)
    // yes it works!!!
} catch (e) {
    console.error(e);
}