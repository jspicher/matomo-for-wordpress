/**
 * Matomo - free/libre analytics platform
 *
 * @link https://matomo.org
 * @license http://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 *
 */

import Website from '../website.js';
import Page from './page.js';

export enum Product {
  CAMERA_TRIPOD_SMALL = 'camera-tripod-small',
  SPOTLIGHT = 'spotlight',
  FOLDING_MONITORS = 'folding-monitors',
  FILM_PROJECTOR_LENS = 'film-projector-lens',
  CEILING_FAN = 'ceiling-fan-pink',
}

class BlogProductPage extends Page {

  open(productSlug = Product.FOLDING_MONITORS) {
    return super.open(`/product/${productSlug}/`);
  }

  async addToCart() {
    await $('.single_add_to_cart_button').waitForExist();
    await browser.execute(() => {
      window.jQuery('.single_add_to_cart_button')[0].click();
    });
    await browser.waitUntil(async () => {
      const exists = await browser.execute(() => {
        return window.jQuery && window.jQuery('a:contains("View cart"):visible').length > 0;
      });
      return exists;
    });

    let checkoutPage = await Website.retry(3, async () => {
      let cp = await browser.execute(() => {
        return window.jQuery ? window.jQuery('a:contains("View cart"):visible').attr('href') : null;
      });

      if (!cp) {
        throw new Error('force retry');
      }

      return cp;
    }, 500);
    const allCookies = await browser.getCookies()
    console.log('ALL COOKIES');
    console.log(allCookies);

    await browser.execute(() => {
      window.jQuery('a:contains("View cart"):visible')[0].click();
    });

    await Website.retry(5, async () => {
      try {
        await browser.waitUntil(() => {
          return browser.execute(() => {
            // the checkout button can have different classes when run locally vs. CI
            return window.jQuery('.checkout-button,.wc-block-cart__submit-button').length > 0;
          });
        }, { timeout: 60000 });
      } catch (e) {
        const allCookies = await browser.getCookies()
        console.log('ALL COOKIES (error)');
        console.log(allCookies);
        await browser.refresh();
        throw e;
      }
    });
  }

  async searchProducts(searchText: string) {
    await browser.execute((t) => {
      window.jQuery('form .wp-block-search__input').val(t);
      window.jQuery('form .wp-block-search__button')[0].click();
    }, searchText);

    await browser.waitUntil(() => {
      return browser.execute(() => {
        return window.jQuery('h1:contains(Search Results Found)').length > 0;
      });
    });
  }

  async checkout() {
    console.log('waiting for checkout button');
    const allCookies = await browser.getCookies()
    console.log('ALL COOKIES2');
    console.log(allCookies);

    await browser.waitUntil(() => {
      return browser.execute(() => window.jQuery('.checkout-button,.wc-block-cart__submit-button').length > 0);
    }, { timeout: 60000 });

    await Website.retry(3, async () => {
      console.log('clicking checkout button');
      try {
        await browser.execute(() => {
          window.jQuery('.checkout-button,.wc-block-cart__submit-button')[0].click();
        });
      } catch (e) {
        const allCookies = await browser.getCookies()
        console.log('ALL COOKIES (error2)');
        console.log(allCookies);
        await browser.refresh();
        throw e;
      }
    });

    await Website.retry(3, async () => {
      try {
        return browser.waitUntil(() => {
          return browser.execute(() => window.jQuery('input#email,#billing_email').length > 0);
        }, { timeout: 60000 });
      } catch (e) {
        const allCookies = await browser.getCookies()
        console.log('ALL COOKIES (error3)');
        console.log(allCookies);
        await browser.refresh();
        throw e;
      }
    });
  }
}

export default new BlogProductPage();
