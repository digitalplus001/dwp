(function () {
  const mount = document.getElementById("site-footer");
  if (!mount) return;

  const footerHtml = `<footer id="footer" class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand">
        <a href="index.html" class="logo">
          <img src="assets/logo-light.png" alt="Digital Wealth Partners">
        </a>
        <p>Digital Wealth Partners is an SEC-registered investment adviser. We bring wealth management, custody and private client structures together for people whose net worth lives in digital assets.</p>
      </div>
      <div class="footer-col">
        <h4>Private Client</h4>
        <ul>
          <li><a href="private-client.html">Overview</a></li>
          <li><a href="service.html?service=llc">LLC &amp; Entity Formation</a></li>
          <li><a href="service.html?service=living-trust">Revocable Living Trust</a></li>
          <li><a href="service.html?service=wapt">Wyoming Asset Protection Trust</a></li>
          <li><a href="service.html?service=crypto-tax">Crypto Tax Support</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Wealth</h4>
        <ul>
          <li><a href="services.html">Our Services</a></li>
          <li><a href="digital-asset-custody.html">Digital Asset Custody</a></li>
          <li><a href="about-us.html">About Us</a></li>
          <li><a href="blog.html">Insights</a></li>
          <li><a href="contact.html">Contact</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h4>Legal</h4>
        <ul>
          <li><a href="legal.html">Legal</a></li>
          <li><a href="privacy-policy.html">Privacy Policy</a></li>
          <li><a href="terms-of-service.html">Terms of Service</a></li>
          <li><a href="disclaimer.html">Disclaimer</a></li>
          <li><a href="refund-policy.html">Refund Policy</a></li>
        </ul>
      </div>
    </div>
    <p class="footer-disclosure">Digital Wealth Partners is not a law firm and does not provide legal or tax advice. LLC formation, trust drafting and estate planning are coordinated with or provided by qualified independent legal counsel licensed in the applicable jurisdiction. Asset protection structures, including Wyoming LLCs and trusts, do not guarantee protection against all claims, creditors or losses. Tax matters are handled through referrals to qualified independent tax professionals. Investment advisory services are provided through Digital Wealth Partners, an SEC-registered investment adviser; registration with the SEC does not imply a particular level of skill or training. Investing in digital assets involves risk, including possible loss of principal. This site is for general educational purposes and is not legal or tax advice.</p>
    <div class="footer-bottom">
      <span>&copy; 2026 <a href="index.html">Digital Wealth Partners</a>. All rights reserved.</span>
      <span>Dallas, Texas &middot; <a href="https://adviserinfo.sec.gov/" target="_blank" rel="noopener">IAPD &mdash; Investment Adviser Public Disclosure</a></span>
    </div>
  </div>
</footer>`;

  mount.outerHTML = footerHtml;
})();
