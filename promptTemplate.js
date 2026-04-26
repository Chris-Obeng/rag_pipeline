import 'dotenv/config'
import { ChatCohere} from "@langchain/cohere";
import { promptTemplate } from "@langchain/core/prompts"
import { supabaseVectorStore } from "@langchain/community/vectorstores/supabase";
import { createClient } from "@supabase/supabase-js";
import { CohereEmbeddings} from "@langchain/cohere";

const supabaseUrl = process.env["SUPABASE_URL "]
const supabaseApiKey = process.env["SUPABASE_API_KEY"]
try {
    const cohereApiKey = process.env["COHERE_API_KEY "]
    const llm =  new ChatCohere({
        apiKey: cohereApiKey,
        model: ''
    })
    const embeddings  = CohereEmbeddings({
        apiKey: cohereApiKey,
        model: ""
    })

    const client = createClient(supabaseUrl, supabaseApiKey)
    const vectorStore = new supabaseVectorStore.fromDocument(embeddings,{
        client,
        tableName: "documents",
        queryName: "match_documents"
    })
    const retriever = vectorStore.asRetriever()

    const  standaloneTemplate = 'Here is a user input turn it into a standalone question: {question}'
    const standalonePrompt = promptTemplate.fromDocument(standaloneTemplate)
    const standaloneQuestionChain = await standalonePrompt.pipe(llm)
    const res = await standaloneQuestionChain.invoke({question: "who is the author of the book, and what is"})
    console.log(res.content);
} catch (error) {
    console.log(error)
}