import type { ko } from "./ko";

export const en: typeof ko = {
  firstTime: "The first time takes a moment. After that it opens right away.",
  wrapUp: { label: "Wrapping up", sub: "Putting it in an order that reads well" },
  presets: {
    report: {
      title: "Writing your report",
      steps: [
        { label: "Converting the calendar", sub: "Aligning your birth time with the solar terms" },
        { label: "Setting the eight characters", sub: "Year · Month · Day · Hour pillars" },
        { label: "Reading the Five Elements and Ten Gods", sub: "Finding what's strong and what's lacking" },
        { label: "Writing the reading", sub: "Personality · relationships · wealth · the flow of luck" },
      ],
    },
    match: {
      title: "Reading your compatibility",
      steps: [
        { label: "Setting both charts", sub: "Laying out each person's eight characters" },
        { label: "Comparing the Five Elements", sub: "Where you complete each other, and where you clash" },
        { label: "Writing the relationship reading", sub: "Tailored to the relationship you chose" },
      ],
    },
    flow: {
      title: "Reading the flow",
      steps: [
        { label: "Reading ten-year and yearly luck", sub: "Layering the energy that arrives that year" },
        { label: "Marking the months", sub: "Months to watch, and months that flow well" },
        { label: "Writing the reading", sub: "Tailored to your chart" },
      ],
    },
    consult: {
      title: "The counselor is reading your chart",
      note: "The first reply takes about 10 seconds",
      steps: [
        { label: "Reading the chart", sub: "Laying out your birth chart" },
        { label: "Sorting out your question", sub: "Going over what you wrote" },
        { label: "Writing the first reply", sub: "Moving to the chat room shortly" },
      ],
    },
  },
  done: "Done",
  didYouKnow: "Did you know",
  tips: [
    "A Four Pillars chart is a record of the energy at the moment you were born, written in eight characters. It isn't a fixed destiny. Think of it as a map of your nature and its currents.",
    "Without a birth time, the Hour Pillar can't be set. Just knowing the time makes the reading much more precise.",
    "A chart with the Five Elements in perfect balance is rare. How you make up for what's lacking is the heart of a reading.",
    "Ten-year luck is the big current that shifts every decade. The same chart reads differently depending on which cycle you're in now.",
  ],
};
