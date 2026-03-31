import React from "react";
import styled from "styled-components";

const Privacy = () => {
  return (
    <Container>
      <Text>Last updated 9th March 2021</Text>
      <MainHeaderText>Privacy Policy</MainHeaderText>
      <HeaderText>Collection of your Personal Information</HeaderText>
      <Text>
        korfball.io may collect personally identifiable information, such as
        your e-mail address, name and telephone number. It will only do this for
        registration and account purposes, and does not re-use or sell this
        information. There is also information about your computer hardware and
        software that may automatically collected by korfball.io. This
        information can include: your IP address, browser type, domain names,
        access times and referring Web site addresses. This information is used
        by korfball.io for the operation of the service, to maintain quality of
        the service, and to provide general statistics regarding use of the
        korfball.io web site.
      </Text>
      <HeaderText>Use of your Personal Information</HeaderText>
      <Text>
        korfball.io collects and uses your personal information to operate
        korfball.io web site and deliver the services you have requested.
        korfball.io does not provide, sell, rent or lease its customer lists to
        third parties. korfball.io does not use or collect sensitive personal
        information, such as race, religion, or political affiliations.
        korfball.io keeps track of pages our customers visit within korfball.io,
        in order to determine what korfball.io services are the most popular.
        korfball.io web will disclose your personal information, without notice,
        only if required to do so by law or in the good faith belief that such
        action is necessary to: (a) conform to the edicts of the law or comply
        with legal process served on korfball.io or the site; (b) protect and
        defend the rights or property of korfball.io; and, (c) act under exigent
        circumstances to protect the personal safety of users of korfball.io, or
        the public.
      </Text>
      <MainHeaderText>Cookie Policy</MainHeaderText>
      <Text>
        korfball.io uses cookies to help customise the website and improve your
        experience. We reserve the right to make changes to this Cookie Policy
        at any time and for any reason. We will alert you about any changes by
        updating the “Last Updated” date of this Cookie Policy. Any changes or
        modifications will be effective immediately upon posting the updated
        Cookie Policy on the Site, and you waive the right to receive specific
        notice of each such change or modification.
      </Text>
      <Text>
        You are encouraged to periodically review this Cookie Policy to stay
        informed of updates. You will be deemed to have been made aware of, will
        be subject to, and will be deemed to have accepted the changes in any
        revised Cookie Policy by your continued use of the Site after the date
        such revised Cookie Policy is posted. This Cookie Policy was generated
        by
        <ExternalLink href="https://termly.io/products/cookie-consent-manager/">
          Termly’s Cookie Consent Manager.
        </ExternalLink>
      </Text>
      <HeaderText>Use of cookies</HeaderText>
      <Text>
        A “cookie” is a string of information which assigns you a unique
        identifier that we store on your computer. Your browser then provides
        that unique identifier to use each time you submit a query to the Site.
        We use cookies on the Site to, among other things, keep track of
        services you have used, record registration information, record your
        user preferences, keep you logged into the Site, facilitate purchase
        procedures, and track the pages you visit. Cookies help us understand
        how the Site is being used and improve your user experience.
      </Text>
      <HeaderText>Types of cookies</HeaderText>
      <Text>
        The following types of cookies may be used when you visit the Site:
      </Text>
      <SubHeaderText>Analytics Cookies</SubHeaderText>
      <Text>
        Analytics cookies monitor how users reached the Site, and how they
        interact with and move around once on the Site. These cookies let us
        know what features on the Site are working the best and what features on
        the Site can be improved.
      </Text>
      <HeaderText>CONTROL OF COOKIES</HeaderText>
      <Text>
        Most browsers are set to accept cookies by default. However, you can
        remove or reject cookies in your browser’s settings. Please be aware
        that such action could affect the availability and functionality of the
        Site. For more information on how to control cookies, check your browser
        or device’s settings for how you can control or reject cookies, or visit
        the following links:
      </Text>
      <ExternalLink href="https://support.apple.com/guide/safari/manage-cookies-and-website-data-sfri11471/mac">
        Apple Safari
      </ExternalLink>

      <ExternalLink href="https://support.google.com/chrome/answer/95647?co=GENIE.Platform%3DDesktop&hl=en">
        Google Chrome
      </ExternalLink>

      <ExternalLink href="https://support.microsoft.com/en-us/windows/microsoft-edge-browsing-data-and-privacy-bb8174ba-9d73-dcf2-9b4a-c582b4e640dd">
        Microsoft Edge
      </ExternalLink>

      <ExternalLink href="https://support.microsoft.com/en-gb/help/17442/windows-internet-explorer-delete-manage-cookies">
        Microsoft Internet Explorer
      </ExternalLink>

      <ExternalLink href="https://support.mozilla.org/en-US/kb/enhanced-tracking-protection-firefox-desktop?redirectslug=enable-and-disable-cookies-website-preferences&redirectlocale=en-US">
        Mozilla Firefox
      </ExternalLink>

      <ExternalLink href="https://help.opera.com/en/latest/">
        Opera
      </ExternalLink>

      <ExternalLink href="https://support.google.com/chrome/answer/95647?co=GENIE.Platform%3DAndroid&hl=en&oco=1">
        Android (Chrome)
      </ExternalLink>

      <ExternalLink href="https://docs.blackberry.com/content/dam/docs-blackberry-com/release-pdfs/en/device-user-guides/BlackBerry-Classic-Smartphone-10.3.3-User-Guide-en.pdf">
        Blackberry
      </ExternalLink>

      <ExternalLink href="https://support.google.com/chrome/answer/95647?co=GENIE.Platform%3DiOS&hl=en&oco=1">
        Iphone or Ipad (Chrome)
      </ExternalLink>

      <ExternalLink href="https://support.google.com/chrome/answer/95647?co=GENIE.Platform%3DAndroid&hl=en&oco=1">
        Iphone or Ipad (Safari)
      </ExternalLink>

      <HeaderText>Contact us</HeaderText>
      <Text>
        If you have any questions of comments on this Cookie Policy, please
        contact us at: info@korfball.io
      </Text>
    </Container>
  );
};

export default Privacy;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  margin: 0 auto;
  height: 100%;
  padding: 60px 10px 5px 10px;
  min-height: calc(100vh - 50px);
  width: 100%;
  max-width: ${(props) => props.theme.layout.maxAppWidth}px;
  background-color: ${(props) => props.theme.colours.mainPageBackground};
  line-height: 1.5;
  padding-bottom: 80px;
`;

const Text = styled.span`
  margin-top: 30px;
  display: flex;
  font-size: 18px;
  margin: 5px 0;
  text-align: left;
  display: inline;
`;

const MainHeaderText = styled.h2`
  margin: 10px 0;
`;

const HeaderText = styled.h3`
  margin: 10px 0;
`;

const SubHeaderText = styled.h4`
  margin: 10px 0;
`;

const ExternalLink = styled.a`
  display: inline;
  color: ${(props) => props.theme.colours.mainColour};
  text-decoration: underline;
  cursor: pointer;
  margin-left: 5px;
  margin-right: 5px;
  &:hover,
  &:active {
    outline: none;
  }
`;
