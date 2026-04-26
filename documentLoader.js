import 'dotenv/config';
import {PDFLoader} from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter} from "@langchain/textsplitters";
import { SupabaseVectorStore } from "@langchain/community/vectorstores/supabase";
import { createClient } from "@supabase/supabase-js";
import { CohereEmbeddings } from "@langchain/cohere";

try {

// single page per document
    const pdfPath = "C:\\Users\\hp\\OneDrive\\Desktop\\langchain\\Never split the difference.pdf"
    const loader  =  new PDFLoader(pdfPath, {
        splitPages: false
    })
    const documents = await loader.load();
    console.log("Document loaded")

// chunking the documents
    const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 500,
        chunkOverlap: 50
    })
    const chunks = await splitter.createDocuments(documents.map(d => d.pageContent))
    console.log("Chunks loaded")

const embeddings = new CohereEmbeddings({
    apiKey: process.env.COHERE_API_KEY,
    model: "embed-v4.0"
})

//create vector store

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const client  = createClient(supabaseUrl, supabaseKey)
const vectorStore = await SupabaseVectorStore.fromDocuments(chunks, embeddings, {
    client,
    tableName: "documents"
})
    console.log("Vector store created successfully")

} catch (error){
    console.log(error)
}





