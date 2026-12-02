"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowCounterClockwise, ArrowRight, CheckCircle, Lightbulb, XCircle } from "@phosphor-icons/react";
import type { Question } from "@/lib/types";

const LETTRES = ["A", "B", "C"];

export function Quiz({ questions, titre }: { questions: Question[]; titre: string }) {
  const [index, setIndex] = useState(0);
  const [reponses, setReponses] = useState<(number | null)[]>(() => questions.map(() => null));
  const [termine, setTermine] = useState(false);
  const verdictRef = useRef<HTMLDivElement>(null);
  const questionRef = useRef<HTMLHeadingElement>(null);
  const scoreRef = useRef<HTMLHeadingElement>(null);
  const premierRendu = useRef(true);

  const q = questions[index];
  const choisi = reponses[index];
  const repondu = choisi !== null;
  const juste = choisi === q.bonne_reponse;
  const score = reponses.filter((r, i) => r === questions[i].bonne_reponse).length;

  // Gestion du focus : après une réponse, on lit l'explication ; à chaque nouvelle question, on lit la question.
  useEffect(() => {
    if (repondu) verdictRef.current?.focus();
  }, [repondu]);
  useEffect(() => {
    if (premierRendu.current) { premierRendu.current = false; return; }
    (termine ? scoreRef : questionRef).current?.focus();
  }, [index, termine]);

  function repondre(i: number) {
    if (repondu) return;
    setReponses((r) => r.map((v, k) => (k === index ? i : v)));
  }

  function suivante() {
    if (index + 1 >= questions.length) setTermine(true);
    else setIndex(index + 1);
  }

  function recommencer() {
    setReponses(questions.map(() => null));
    setIndex(0);
    setTermine(false);
  }

  if (termine) {
    const parfait = score === questions.length;
    return (
      <div className="carte quiz score">
        <span className="chiffre" aria-hidden="true">{score}/{questions.length}</span>
        <h3 ref={scoreRef} tabIndex={-1}>
          <span className="sr-only">Résultat : {score} bonne{score > 1 ? "s" : ""} réponse{score > 1 ? "s" : ""} sur {questions.length}. </span>
          {parfait ? "Bravo, vous avez les bons réflexes !" : score >= 2 ? "Très bien, vous y êtes presque !" : "Pas de panique : c’est en s’entraînant qu’on apprend."}
        </h3>
        <p style={{ margin: 0 }}>
          {parfait ? "Vous saurez reconnaître cette arnaque. Pensez à prévenir vos proches." : "Voici un récapitulatif pour retenir l’essentiel."}
        </p>
        <ol className="recap" aria-label="Récapitulatif de vos réponses">
          {questions.map((qq, i) => {
            const ok = reponses[i] === qq.bonne_reponse;
            return (
              <li key={i}>
                {ok ? <CheckCircle className="ok" size={28} weight="fill" aria-label="Bonne réponse" /> : <XCircle className="ko" size={28} weight="fill" aria-label="Réponse à revoir" />}
                <span>
                  {qq.question}
                  <small>Bonne réponse : {qq.choix[qq.bonne_reponse]}</small>
                </span>
              </li>
            );
          })}
        </ol>
        <div className="actions">
          <button className="bouton secondaire" onClick={recommencer}>
            <ArrowCounterClockwise size={22} weight="bold" aria-hidden="true" />
            Recommencer le quiz
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="carte quiz">
      <div className="quiz-entete">
        <span>Question {index + 1} sur {questions.length}</span>
        <span>{score} bonne{score > 1 ? "s" : ""} réponse{score > 1 ? "s" : ""}</span>
      </div>
      <div
        className="progression"
        role="progressbar"
        aria-label={`Avancement du quiz « ${titre} »`}
        aria-valuemin={0}
        aria-valuemax={questions.length}
        aria-valuenow={index + (repondu ? 1 : 0)}
      >
        <span style={{ width: `${((index + (repondu ? 1 : 0)) / questions.length) * 100}%` }} />
      </div>

      <h3 ref={questionRef} tabIndex={-1} id={`q-${index}`}>{q.question}</h3>

      <div className="choix" role="group" aria-labelledby={`q-${index}`}>
        {q.choix.map((c, i) => {
          const estBonne = i === q.bonne_reponse;
          const estChoisie = i === choisi;
          const classe = !repondu ? "" : estBonne ? "juste" : estChoisie ? "faux" : "attenue";
          return (
            <button key={i} type="button" className={classe} disabled={repondu} onClick={() => repondre(i)}>
              <span className="lettre" aria-hidden="true">
                {repondu && estBonne ? <CheckCircle size={26} weight="fill" /> : repondu && estChoisie ? <XCircle size={26} weight="fill" /> : LETTRES[i]}
              </span>
              <span>{c}</span>
              {repondu && (estBonne || estChoisie) && (
                <span className="marque-etat">
                  {estBonne ? "Bonne réponse" : "Votre réponse"}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {repondu && (
        <>
          <div ref={verdictRef} tabIndex={-1} className={`verdict ${juste ? "ok" : "ko"}`}>
            <h3>
              {juste ? <CheckCircle size={26} weight="fill" aria-hidden="true" /> : <Lightbulb size={26} weight="fill" aria-hidden="true" />}
              {juste ? "Exactement !" : "Pas tout à fait, mais c’est bien d’apprendre ici."}
            </h3>
            <p>{q.explication}</p>
          </div>
          <button className="bouton large" onClick={suivante}>
            {index + 1 >= questions.length ? "Voir mon résultat" : "Question suivante"}
            <ArrowRight size={22} weight="bold" aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
