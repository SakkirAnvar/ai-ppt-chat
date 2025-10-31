import Head from "next/head";
import Chat from "../components/Chat";

export default function Home() {
  return (
    <>
      <Head>
        <title>{process.env.NEXT_PUBLIC_SITE_TITLE || "AI PPT Chat"}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="container">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold">AI PPT Chat</h1>
            <p className="text-sm text-slate-500">
              Generate and edit PowerPoint decks from chat prompts.
            </p>
          </div>
          <div className="text-sm text-slate-400">Powered by Gemini •</div>
        </div>

        <Chat />
      </div>
    </>
  );
}
