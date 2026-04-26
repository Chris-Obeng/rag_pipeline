import 'dotenv/config'
import {CohereEmbeddings} from "@langchain/cohere";
import {createClient} from "@supabase/supabase-js";
import {SupabaseVectorStore} from "@langchain/community/vectorstores/supabase";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const cohereApiKey = process.env.COHERE_API_KEY;

const client = createClient(supabaseUrl, supabaseKey)
if (!client) {
    throw new Error("Failed to create client")
} else {
    console.log("Client created successfully")
}
const embeddings = new CohereEmbeddings({
    apiKey: cohereApiKey,
    model: "embed-v4.0"
})
const vectorStore = new SupabaseVectorStore(embeddings, {
    client,
    tableName: "documents",
    queryName: "match_documents"
})
const retriever = vectorStore.asRetriever(6)

export {retriever}
