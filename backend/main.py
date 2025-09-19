from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import openai, os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()
openai.api_key = os.getenv("OPENAI_API_KEY")
print(os.getenv("OPENAI_API_KEY"))
app = FastAPI()

# ✅ Enable CORS so React (http://localhost:3000) can connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request model
class NoteRequest(BaseModel):
    text: str

@app.post("/api/summarize")
def summarize(note: NoteRequest):
    print("👉 Received text:", note.text)  # Debug input
    if not note.text.strip():
        raise HTTPException(status_code=400, detail="Note text cannot be empty")

    try:
        # ✅ Use new chat.completions API
        response = openai.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are a helpful assistant that summarizes notes."},
                {"role": "user", "content": note.text}
            ],
            max_tokens=50,
            temperature=0.7
        )
        print("👉 Raw OpenAI response:", response)  # Debug output
        summary = response.choices[0].message.content.strip()
        return {"summary": summary}
    except Exception as e:
        print("❌ OpenAI Error:", str(e))  # Debug log
        raise HTTPException(status_code=500, detail=f"OpenAI API error: {str(e)}")
