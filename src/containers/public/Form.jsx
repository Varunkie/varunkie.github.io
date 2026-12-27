import { Context } from "../../controllers/contexts/DataContext";

import people from "../../resources/content/people.json";
import questions from "../../resources/content/questions_v2.json";

import routes from '../../settings/routes/backend.routes';
import ns from '../../settings/routes/locales.routes';

import { useTranslation, Trans } from "react-i18next";
import { useState, useContext, useCallback, useEffect } from 'react';
import axios from 'axios';

import { WaveContainer } from "../../components/layouts/WaveContainer";
import Sparkles from "../../components/effects/Sparkles";

import { SubmitButton } from "../../components/styles/CustomButton";
import { InputWithButton, RadioWithButton } from "../../components/styles/CustomInput";
import { WindowWithBorder } from "../../components/styles/CustomWindow";

import { generateQuestions, calculateResults, getItem } from "../../utils/algorythms/ResultMath";

export const NUMBER_OF_QUESTIONS = 20;
export const TOKEN_VERSION = "v2";
export const DEBUG_MODE = false;
export const ONLINE_MODE = true;

export const NewForm = () => {
  const { t } = useTranslation([ns.form, ns.common]);
  const { localData, setLocalData } = useContext(Context);
  const result = getItem(localData.country);
  const [error, setError] = useState();

  /* -------------------------- */

  const repeatForm = useCallback(() => {
    setLocalData({});
  }, [setLocalData]);

  const checkCountry = useCallback((code, defaultValue) => {
    axios.get(routes.player, { params: { code }})
      //.then(result => result.json())
      .then(res => {
        if (DEBUG_MODE) console.log(res);
        setLocalData(temp => ({ ...temp, country: res.data }));
      }).catch(err => {
        if (!ONLINE_MODE && defaultValue) 
          setLocalData(temp => ({ ...temp, country: defaultValue }));
      });
  }, [setLocalData]);

  const updatePlayer = useCallback(() => {
    const results = calculateResults(localData);
    if (DEBUG_MODE) console.log(results);
    axios.post(routes.player, { ...localData, results })
      .then(res => {
        checkCountry(localData.data.code);
      }).catch(err => {
        if (!ONLINE_MODE) checkCountry(localData.data.code, results[0].code);
        else setError("form.errors.submit");
      });

    setLocalData(temp => ({ ...temp, results }));
  }, [localData, setLocalData, setError, checkCountry]);

  const deletePlayer = useCallback(() => {
    axios.delete(routes.player + "/" + localData.data.code)
      .then(res => {
        setLocalData({});
      }).catch(err => {
        if (!ONLINE_MODE)
          setLocalData({});
      });
  }, [localData]);

  /* -------------------------- */

  useEffect(() => {
    if (localData && !localData.token) {
      setLocalData(temp => ({ ...temp, data: people[temp.data.code], token: TOKEN_VERSION }));
    }
  }, [setLocalData]);

  useEffect(() => {
    if (localData && localData.data && localData.data.code)
      checkCountry(localData.data.code);
  }, [checkCountry]);

  /* -------------------------- */

  return (<>
      { localData && ((localData.country) || (localData.values && localData.values.index >= localData.indexes.length)) ? 
        <>
          <div className="absolute w-full h-full overflow-hidden select-none -z-10">
            <img className="w-full h-full min-h-screen object-cover select-none pointer-events-none"
              src="https://cdnb.artstation.com/p/assets/images/images/061/105/551/large/virag-agg-casino-final-2880x1440.jpg?1680024444" alt="" />
          </div>

          <WindowWithBorder className="w-9/10 xs:w-3/4 md:w-1/2 space-y-4 my-12 px-4 items-center">
            {
              error != null ? <FormWithError>{t(error)}</FormWithError>
                : result ? <FormWithResult t={t} result={result} data={localData} repeatForm={deletePlayer} />
                  : <FormWithSubmit t={t} data={localData} updatePlayer={updatePlayer} repeatForm={repeatForm} />
            }
          </WindowWithBorder>
        </>
          :
        <>
          <div className="absolute w-full h-full overflow-hidden select-none -z-10">
            <img className="w-full min-h-screen object-cover select-none pointer-events-none"
              src="https://cdnb.artstation.com/p/assets/images/images/061/105/551/large/virag-agg-casino-final-2880x1440.jpg?1680024444" alt="" />
          </div>

          <FormWithCode t={t} 
            data={localData} setData={setLocalData} 
            checkCountry={checkCountry} />

          <WaveContainer className="bg-div-bg relative" fill="fill-div-bg" height="50" top>
            <div className="w-4/5 sm:w-2/3 py-8 space-y-8">
              {localData && localData.data 
                && 
                  <FormWithQuestion t={t} 
                    data={localData} setData={setLocalData} 
                    checkData={checkCountry} />}

              { localData && localData.error && localData.error.type === "no-list" && 
                  <FormWithError>{t("form.errors.nolist")}</FormWithError>
              }
            </div>
          </WaveContainer>
          <div className="grow bg-div-bg z-10"></div>
        </>
      }
  </>);
};

const FormWithCode = ({ t, data, setData, checkCountry }) => {
  const [code, setCode] = useState("");
  const submitted = data && data.data;

  const checkCode = useCallback(() => {
    if (people[code]) {
      const array = generateQuestions(NUMBER_OF_QUESTIONS);
      setData({ data: people[code], indexes: array, values: { index: 0, options: [] }, token: TOKEN_VERSION });
      checkCountry(code);
    } else {
      setData({ error: { type: "no-list" }});
    }
  }, [code, setData]);

  return (
    <div className="py-8 flex flex-col items-center">
      <Sparkles className="w-16 h-16 z-10 fill-icon translate-y-3" stars={3} />

      <div className="w-2/3 md:w-1/3 space-y-2 py-8">
        <WindowWithBorder className="px-4">
          <h2>
            { submitted ? <>
              <Trans i18nKey="header.contents.welcome" t={t}
                context={data.data.gender} values={{ name: data.data.name }}>
                <span className="font-bold"></span>
              </Trans> 
            </> :
              <Trans i18nKey="header.subtitle" t={t}>
                <span className="font-bold"></span>
              </Trans> 
            }
          </h2>
        </WindowWithBorder>

        { !submitted &&
          <InputWithButton className="space-x-2" 
            type="text" name="user_code" 
            value={code} onChange={(e) => setCode(e.target.value)}
            onClick={checkCode} />
        }
      </div>
    </div>
  );
};

const FormWithQuestion = ({ t, data, setData }) => {
  const [option, setOption] = useState(null);

  const checkOption = useCallback(() => {
    if (option === 0 || option > 0) {
      document.getElementById('scroll').scrollIntoView({ behavior: 'smooth' });
      setData(temp => ({ ...temp, values: { ...temp.values, index: temp.values.index + 1, options: [...temp.values.options, option] }}));
      setOption(undefined);
    }
  }, [option, setOption, setData]);

  return (<>
    <div className="flex flex-col md:flex-row space-x-8 space-y-4 pt-12 items-center">
      <div className="">
        <img className="w-60 object-cover"
          src="https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/57d366f3-1e58-4249-883e-29c54ac159ea/d41lk1u-bbe4f482-9c3b-43e7-b5b9-6f4bdc81a5ef.png/v1/fill/w_270,h_300/png_pet_society_by_cosgroverrusher_d41lk1u-fullview.png?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7ImhlaWdodCI6Ijw9MzAwIiwicGF0aCI6Ii9mLzU3ZDM2NmYzLTFlNTgtNDI0OS04ODNlLTI5YzU0YWMxNTllYS9kNDFsazF1LWJiZTRmNDgyLTljM2ItNDNlNy1iNWI5LTZmNGJkYzgxYTVlZi5wbmciLCJ3aWR0aCI6Ijw9MjcwIn1dXSwiYXVkIjpbInVybjpzZXJ2aWNlOmltYWdlLm9wZXJhdGlvbnMiXX0.nVZJX6kfk11R6-0pxfmyjB0zDkwn4gRNM3IAwKXC-9E" alt="" />
      </div>
      <div className="w-full bg-div flex relative mx-auto justify-center items-center px-4 py-2
        border-div-border border-b-div-border border-t-8 border-b-8 rounded-2xl overflow-hidden">
          { data.values.index == 0 ? 
            t("form.header.title", { name: data.data.name, number: data.indexes.length, count: questions.length, context: data.data.gender })
          : data.values.index <= NUMBER_OF_QUESTIONS / 4 ?
            t("form.header.contents.starting", { name: data.data.name, context: data.data.gender })
          : data.values.index <= NUMBER_OF_QUESTIONS / 2 ?
            t("form.header.contents.midway", { name: data.data.name, context: data.data.gender })
          : 
            t("form.header.contents.ending", { name: data.data.name, context: data.data.gender })
          }
      </div>
    </div>

    <div className="w-full h-1 border-div-line border-b-8 rounded-2xl" id="scroll">
    </div>

    <div className="flex flex-col md:flex-row items-center space-x-4 space-y-2">
      <h2 className="text-6xl font-bold">
        {data.values.index + 1}
      </h2>

      <div className="grow bg-div px-4 py-2 flex text-center
        border-div-border border-div-border border-t-8 border-b-8 rounded-2xl overflow-hidden">
          {questions[data.indexes[data.values.index]].title}
      </div>
    </div>

    <div className="w-full h-1 border-b-line border-b-8 rounded-2xl">
    </div>

    <div className="w-full bg-div px-4 py-4 mb-8 xs:mb-0 flex text-center space-x-4 md:mt-8
      border-t-div-border border-b-div-border border-t-8 border-b-8 rounded-2xl overflow-hidden">

      <RadioWithButton className="w-full"
        type="radio" name={`option_${data.values.index}`} 
        options={questions[data.indexes[data.values.index]].options} 
        onChange={e => setOption(e.target.value)} 
        onClick={checkOption} />

    </div>
  </>);
};

const FormWithSubmit = ({ t, data, updatePlayer, repeatForm }) => {
  return (<>
    <img className="w-60 object-cover mx-auto"
      src="https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/57d366f3-1e58-4249-883e-29c54ac159ea/d41lk1u-bbe4f482-9c3b-43e7-b5b9-6f4bdc81a5ef.png/v1/fill/w_270,h_300/png_pet_society_by_cosgroverrusher_d41lk1u-fullview.png?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7ImhlaWdodCI6Ijw9MzAwIiwicGF0aCI6Ii9mLzU3ZDM2NmYzLTFlNTgtNDI0OS04ODNlLTI5YzU0YWMxNTllYS9kNDFsazF1LWJiZTRmNDgyLTljM2ItNDNlNy1iNWI5LTZmNGJkYzgxYTVlZi5wbmciLCJ3aWR0aCI6Ijw9MjcwIn1dXSwiYXVkIjpbInVybjpzZXJ2aWNlOmltYWdlLm9wZXJhdGlvbnMiXX0.nVZJX6kfk11R6-0pxfmyjB0zDkwn4gRNM3IAwKXC-9E" alt="" />
      
    <p className="text-center">
      <Trans i18nKey="form.results.title" context={data.data.gender} t={t}>
        <span className="font-bold"></span>
      </Trans> 
    </p>

    <div className="flex mx-auto space-x-4">
      <SubmitButton className="px-4 py-2"
        onClick={updatePlayer}>
          {t("form.buttons.submit")} 
      </SubmitButton>
      { (DEBUG_MODE || data.data.code === "A4M1N") && 
        <SubmitButton className="px-4 py-2"
          onClick={repeatForm}>
            Repetir
        </SubmitButton>
      }
    </div>

    <p className="text-center">
      <Trans i18nKey="form.results.subtitle" context={data.data.gender} t={t}>
        <span className="font-bold"></span>
      </Trans> 
    </p>
  </>);
};

const FormWithResult = ({ t, result, data, repeatForm }) => {
  return (<>
    <p className="text-center">
      <Trans i18nKey={`form.results.contents.descriptions.${result.code}`} 
        name={data.data.name} context={data.data.gender} t={t}>
        <span className="font-bold"></span>
      </Trans> 
    </p>

    <img className="w-60 object-cover mx-auto"
      src={result.image} alt="" />

    <p className="text-center">
      <Trans i18nKey={"form.results.contents.explication"} 
        name={data.data.name} context={data.data.gender} t={t}>
        <span className="font-bold"></span>
      </Trans> 
    </p>

    <div className="flex mx-auto space-x-4">
      { (DEBUG_MODE || data.data.code === "A4M1N") && 
        <SubmitButton className="px-4 py-2"
          onClick={repeatForm}>
            Repetir
        </SubmitButton>
      }
    </div>

    <p className="text-center">
      <Trans i18nKey="form.results.contents.thanks" 
        name={data.data.name} context={data.data.gender} t={t}>
        <span className="font-bold"></span>
      </Trans> 
    </p>
  </>);
};

const FormWithError = ({ children }) => {
  return (<>
    <div className="flex flex-col md:flex-row items-center space-x-8 space-y-4">
      <div>
        <img className="w-180 object-cover"
          src="https://www.yaycasino.com/_next/static/media/errorMsgImg.8253791a.webp" alt="No Cheating" />
      </div>
      <div className="font-bold text-red-600">
        {children}
      </div>
    </div>
  </>);
};

export default NewForm;
