// A sample library that exercises every question type. Loaded from the empty state.
export const SAMPLE_LIBRARY = {
  title: "Muestra: un fin de semana",
  description: "A short sample set: preterite, ser vs estar and weekend vocabulary. One of every question type.",
  level: "A2",
  tags: ["sample", "preterite", "vocab"],
  questions: [
    {
      type: "multiple_choice",
      prompt: "¿Cuál es el pretérito de «ir» para «nosotros»?",
      choices: ["fuimos", "íbamos", "vamos", "iremos"],
      answer: "fuimos",
      explanation: "«Ir» and «ser» share preterite forms: fui, fuiste, fue, fuimos, fueron.",
    },
    {
      type: "fill_blank",
      prompt: "Conjugate in the preterite.",
      sentence: "El sábado yo ___ (ir) al mercado y ___ (comprar) fruta.",
      answers: ["fui", "compré"],
      hint: "Both verbs are in the yo form.",
    },
    {
      type: "flashcard",
      front: "la sobremesa",
      back: "time spent chatting at the table after a meal",
      note: "Nos quedamos de sobremesa hasta las cinco.",
    },
    {
      type: "translate",
      direction: "en-es",
      prompt: "We were tired.",
      answers: ["Estábamos cansados.", "Nosotros estábamos cansados.", "Estábamos cansadas.", "Nosotras estábamos cansadas."],
      explanation: "Temporary states use «estar»; the imperfect describes how things were.",
    },
    {
      type: "true_false",
      statement: "Nationality uses «estar»: Estoy mexicano.",
      answer: false,
      explanation: "Nationality is an identity trait, so it uses «ser»: Soy mexicano.",
    },
    {
      type: "matching",
      prompt: "Match each verb to its meaning.",
      pairs: [["madrugar", "to get up early"], ["trasnochar", "to stay up late"], ["aprovechar", "to make the most of"], ["descansar", "to rest"]],
    },
    {
      type: "word_order",
      prompt: "Last weekend we went to the beach.",
      sentence: "El fin de semana pasado fuimos a la playa.",
      alternatives: ["Fuimos a la playa el fin de semana pasado."],
    },
    {
      type: "translate",
      direction: "es-en",
      prompt: "¿Qué hiciste anoche?",
      answers: ["What did you do last night?", "What did you do last night"],
    },
    {
      type: "fill_blank",
      sentence: "Mi hermana ___ (estar) enferma ayer, así que no ___ (salir).",
      answers: [["estuvo", "estaba"], "salió"],
      explanation: "Both «estuvo» and «estaba» work here, depending on whether you frame it as a completed or ongoing state.",
    },
    {
      type: "flashcard",
      front: "madrugar",
      back: "to get up very early",
      note: "Los domingos no me gusta madrugar.",
    },
  ],
};
