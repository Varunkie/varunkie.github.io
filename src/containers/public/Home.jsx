import routes from "../../settings/routes/frontend.routes";
import ns from '../../settings/routes/locales.routes';
import images from "../../resources/images";

import { useTranslation, Trans } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useCallback } from "react";

import { FloatSparkles, FloatImage } from "../../components/layouts/FloatContainer";
import { WaveContainer } from "../../components/layouts/WaveContainer";
import { HardText as WaveText } from "../../components/effects/WaveText";

import { WindowWithBackground, WindowWithBorder } from "../../components/styles/CustomWindow";
import { WaveWith, WithSparkles } from "../../components/styles/CustomWaveText";
import { OpenButton } from "../../components/styles/CustomButton";

const Home = () => {
  const { t } = useTranslation([ns.home, ns.common]);
  const navigate = useNavigate();

  const handleNavigate = useCallback(() => {
    navigate(`/${routes.form}`);
  }, []);

  return (<>
    <div className="absolute w-full h-full overflow-hidden select-none">
      <img className="w-full h-screen object-cover select-none pointer-events-none"
        src="https://images4.alphacoders.com/819/thumb-1920-819105.jpg" alt="" />
    </div>

    <WindowWithBackground className="relative flex justify-end items-center">
      <div className="flex text-2xl space-x-4 text-font-bold tracking-widest items-center font-bold uppercase drop-shadow-[0_1.2px_1.2px_rgba(0,0,0,0.8)]"
        style={{ 'fontFamily' : 'Times Ten LT Std Roman', 'InkscapeFontSpecification': 'Times Ten LT Std Roman, Bold' }}>
        <h2 className="">{t("header.subtitles.firstname")}</h2>
        <h2 className="">{t("header.subtitles.lastname")}</h2>
        <h2 className="select-none">'</h2>
      </div>
      <img className="w-full -mt-8 md:-mt-10" src={images.pages.logo} alt="" />

      <div className="absolute bottom-8 right-8 rotate-1 w-full flex text-font-bold text-xl tracking-widest justify-end font-bold uppercase drop-shadow-[0_1.2px_1.2px_rgba(0,0,0,0.8)]"
        style={{ 'fontFamily' : 'Times Ten LT Std Roman', 'InkscapeFontSpecification': 'Times Ten LT Std Roman, Bold' }}>
        <h3 className="">{t("header.subtitles.addon")}</h3>
      </div>
    </WindowWithBackground>

    <WaveContainer className="bg-div-bg px-8 py-12 relative" fill="fill-div-bg" top>
      <WindowWithBorder className="xs:w-11/12 sm:w-2/3">
        <div className="w-9/12 sm:w-2/3 space-y-3 mx-auto">

          <WaveWith className="fill-font-bold" value={t("main.title")}>
            <WithSparkles className="fill-icon-bold" />
          </WaveWith>

          <div className="md:flex">
            <div className="md:w-180 flex md:order-last mx-auto">
              <img className="object-none mx-auto"
                src="https://static.wikia.nocookie.net/horadeaventura/images/0/0a/Dulce_Principe_Pet_Society.png/revision/latest?cb=20121208011648&path-prefix=es" alt="" />
            </div>

            <div className="pr-0 md:pr-6 flex flex-col grow relative space-y-0 justify-center text-justify">
              <p>
                <Trans i18nKey="main.contents.explication" t={t}>
                  <span className="text-font-bold font-bold"></span>
                  <span className="text-font-bold italic"></span>
                </Trans>
              </p>

              <OpenButton className="relative my-2 mx-auto" 
                onClick={handleNavigate}>
                  {t("forms.actions.open", { ns: ns.common })}
              </OpenButton>

              <p>
                <Trans i18nKey="main.contents.caption" t={t}>
                  <span className="text-font-bold font-bold"></span>
                  <span className="text-font-bold italic"></span>
                  <span className="text-font-bold underline"></span>
                  <span className="text-font-bold font-bold"></span>
                </Trans>
              </p>
            </div>
          </div>

        </div>
      </WindowWithBorder>
    </WaveContainer>
  </>);
};

export default Home;
