import 'dotenv/config'
import {PromptTemplate} from "@langchain/core/prompts";
import {ChatCohere} from "@langchain/cohere";
import {StringOutputParser} from "@langchain/core/output_parsers";
import {retriever} from "./retriever.js";
import {RunnableSequence, RunnablePassthrough} from "@langchain/core/runnables";

const formatDocs = (docs) => docs.map(d => d.pageContent).join("\n\n");


const cohereApiKey = process.env.COHERE_API_KEY;

try {
    const llm = new ChatCohere({
        apiKey: process.env.COHERE_API_KEY,
        model: "command-r-plus-08-2024"
    })

    const standaloneTemplate = 'Here is a user input turn it into a standalone question: {question}'
    const standalonePrompt = PromptTemplate.fromTemplate(standaloneTemplate)

    const answerTemplate = 'you are a friendly and a helpful, answer the user question based on the context provided: {context}, user question: {question}, answer:'
    const answerPrompt = PromptTemplate.fromTemplate(answerTemplate)

    const chain = RunnableSequence.from([
        standalonePrompt,
        llm,
        new StringOutputParser(),
        {
            context: retriever
        },
        {constext: prevState => formatDocs(prevState)},
        answerPrompt,
        llm,
        new StringOutputParser()
    ])

    const res = chain.invoke({question: "who is the author of the book, and what is this particular book book about?"})
    console.log(res)

} catch (error) {
    console.log(error)
}
