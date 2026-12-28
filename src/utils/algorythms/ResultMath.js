import questions from "../../resources/content/questions_v2.json";
import countries from "../../resources/content/countries.json";
import people from "../../resources/content/people.json";

export const TOKEN_VERSION = "v2";

export const createData = (code) => {
  const array = generateQuestions(questions.length);
  return ({ data: people[code], indexes: array, values: { index: 0, options: [] }, token: TOKEN_VERSION });
}

export const generateQuestions = (limit = 10) => {
  const array = [];
  for (let i = 0; i < limit; i++) {
    let initial_index = Math.floor(Math.random() * questions.length);
    let current_index = initial_index;
    while (array.some(value => value === current_index))
    {
      if (current_index + 1 === questions.length)
        current_index = 0;
      else
        current_index += 1;

      if (current_index === initial_index) break;
    }
    array.push(current_index);
  } 
  return array;
};

export const calculateResults = (data) => {
  let score = [];
  for (let i = 0; i < 4; i++)
    score.push({ id: i, points: 0 });

  let results = [];
  for (let i = 0; i < countries.length; i++)
    results.push({ id: i, code: countries[i].code, points: 0 });

  for (let i = 0; i < data.values.options.length; i++) {
    let question = questions[data.indexes[i]];
    let option = question.options[data.values.options[i]];

    score[0].points += parseInt(option.points.militar);
    score[1].points += parseInt(option.points.culture);
    score[2].points += parseInt(option.points.science);
    score[3].points += parseInt(option.points.religion);
  }

  for (let i = 0; i < results.length; i++)
    for (let j = 0; j < score.length; j++)
      results[i].points += score[j].points * countries[i].multi[j];

  results.sort((a, b) => b.points - a.points);
  return results;
};

export const getItem = (code) => {
    if (code != null)
        for (let i = 0; i < countries.length; i++)
            if (countries[i].code == code)
                return countries[i];
    return null;
};
