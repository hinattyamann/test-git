import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { FiArrowUpRight, FiFileText } from "react-icons/fi";
import { auth } from "@/auth";
import Breadcrumb from "@/components/Breadcrumb";
import FileCard from "@/components/FileCard";
import FileTree from "@/components/FileTree";
import { getRepositoryContents, getRepositoryRawFile } from "@/lib/github";
import { isViewableFile } from "@/lib/viewable-files";
import ExpressionQuiz from "./ExpressionQuiz";
import { parseExpressions } from "./quiz";

export const expressionsPath = "実践英語/令和8年度_UsefulExpressions";
const sheets = ["IMG_7060.jpeg", "IMG_7061.jpeg"];

async function loadMaterial() {
  try {
    const [items, file] = await Promise.all([
      getRepositoryContents(expressionsPath),
      getRepositoryRawFile(expressionsPath + "/quiz.json"),
    ]);
    return { items, expressions: parseExpressions(await file.json()) };
  } catch (error) {
    console.error("Useful Expressions の取得に失敗", error instanceof Error ? error.name : "");
    return null;
  }
}

export default async function ExpressionsFolder() {
  if (!(await auth())) redirect("/auth/login");
  const material = await loadMaterial();
  if (!material) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-2xl font-black">Useful Expressions</h1>
        <p role="alert" className="my-5 text-red-700">
          問題を読み込めませんでした。時間をおいて再読み込みしてください。
        </p>
        <FileTree path={expressionsPath} />
      </section>
    );
  }

  const { items, expressions } = material;
  const others = items.filter(item => !sheets.includes(item.name) &&
    (item.type === "dir" || isViewableFile(item)));

  return (
    <section className="mx-auto max-w-4xl px-4 py-5 sm:px-6 sm:py-8">
      <Breadcrumb path={expressionsPath} />
      <ExpressionQuiz expressions={expressions}>
        <h2 className="mt-7 mb-3 flex items-center gap-2 font-bold text-slate-800">
          <FiFileText aria-hidden /> 授業プリント
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {sheets.map((name, i) => {
            const sheet = items.find(item => item.name === name);
            if (!sheet) return <p key={name}>{name} が見つかりません。</p>;
            const path = encodeURIComponent(sheet.path);
            return (
              <Link key={name} href={`/viewer?path=${path}`}
                className="focus-ring group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition hover:border-blue-300 hover:shadow-md">
                <Image src={`/api/github/raw?path=${path}&thumbnail=1`} alt=""
                  width={104} height={78} unoptimized
                  className="aspect-4/3 w-24 rounded-lg bg-slate-100 object-cover sm:w-28" />
                <div className="min-w-0">
                  <p className="font-bold">プリント {i + 1}</p>
                  <p className="mt-1 text-sm text-slate-600">{i === 0 ? "No. 1 – 21" : "No. 22 – 42"}</p>
                  <p className="mt-1 truncate text-xs text-slate-500">{name}</p>
                </div>
                <FiArrowUpRight className="mr-2 ml-auto shrink-0 text-blue-600" aria-hidden />
              </Link>
            );
          })}
          {others.map(item => <FileCard key={item.path} item={item} />)}
        </div>
      </ExpressionQuiz>
    </section>
  );
}
