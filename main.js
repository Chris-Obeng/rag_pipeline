import 'dotenv/config'
import {PromptTemplate} from "@langchain/core/prompts";
import {ChatCohere} from "@langchain/cohere";
import {StringOutputParser} from "@langchain/core/output_parsers";
import {retriever} from "./retriever.js";
import {RunnableSequence, RunnablePassthrough} from "@langchain/core/runnables";
import {formatConvHistory} from "./utils/formatConvHistory.js";

const formatDocs = (docs) => docs.map(d => d.pageContent).join("\n\n");


const cohereApiKey = process.env.COHERE_API_KEY;

try {
    const llm = new ChatCohere({
        apiKey: process.env.COHERE_API_KEY,
        model: "command-r-plus-08-2024"
    })

    const conversationHistory = []
    const standaloneTemplate = `Here is a user input turn it into a standalone question: {question}. and this is the conversationHistory: {conv_history}`
    const standalonePrompt = PromptTemplate.fromTemplate(standaloneTemplate)

    const answerTemplate = `you are a friendly and a helpful, answer the user question based on the context provided: {context}, user question: {question}, also this is the conversationHistory: {conv_history}. answer:`
    const answerPrompt = PromptTemplate.fromTemplate(answerTemplate)

    const standaloneChain = standalonePrompt
        .pipe(llm)
        .pipe(new StringOutputParser())
    const retrieverChain = RunnableSequence.from([
        prevState => prevState.standalone_question,
        retriever,
        formatDocs
    ])
    const answerChain = answerPrompt
        .pipe(llm)
        .pipe(new StringOutputParser())

    const chain = RunnableSequence.from([
        {
            standalone_question: standaloneChain,
            original_input: new RunnablePassthrough()
        },
        {
            context: retrieverChain,
            question: ({original_input}) => original_input.question,
            conv_history: ({original_input}) => original_input.conv_history
        },
        answerChain
    ])

    function passQuestion() {
        const question = "what is my name?"
        conversationHistory.push(question)
        return question
    }

    const res = chain.invoke({
        question: passQuestion(),
        conv_history: formatConvHistory(conversationHistory)
    })
    console.log(await res)

} catch (error) {
    console.log(error)
}
