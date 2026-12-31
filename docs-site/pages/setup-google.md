---
nav: 3. Google accounts
title: Google *accounts*
lede: Stop Google charging for new accounts, make a unit for Leftajar, and make a pretend child to try it all on.
---
Do this at [admin.google.com](https://admin.google.com), in this order, so that nothing starts to cost money. Google says that a new account or setting can take a day to work, so this is a good evening job.

## Turn automatic licences off

If this is on, a new account can cost money from the moment it is made.

1. Open **Billing > Subscriptions**. If Cloud Identity Free is not in the list, add it under **Billing > Buy or upgrade > Cloud Identity**. Leave the box **Switch off Auto-Assign** ticked. It should cost £0.00: stop if it asks for more. Google does not let you cancel it later, though it costs nothing to keep.
2. Open **Billing > License settings** and choose the top of the organisation on the left.
3. If your Workspace subscription says **On**, point to it, choose **Edit**, then **Off**, and save. Everybody who has a licence keeps it.
4. Look at each unit below. One that says **On** for itself stays on.

You should see **Off** beside the subscription.

## Make the units

1. In **Directory > Organizational units**, make `Leftajar`. Inside it, make one unit for each child: `Child 1`, `Child 2`.
2. Go back to **Billing > License settings** and choose `Leftajar`. Edit the subscription, choose **Off**, then **Override**. Now licences stay off here even if you turn them on for the rest of the family.

Everything is set on `Leftajar`, and the units inside it inherit it. **Never set anything at the top.** That would reach your own accounts. Read the unit's name before every save.

## Make the pretend child

1. Open **Directory > Users > Add new user** and invent a name.
2. **Before you add it,** open **Manage user’s password, organizational unit, and profile photo**. Choose the unit `Leftajar`. Google marks this as optional, and it is easy to miss. Without it the account lands at the top, where none of this applies.
3. Choose the password there yourself. If there is a box asking for a new password at the next sign-in, clear it.
4. Open the new user and look at **Licenses**. You should see Cloud Identity Free and nothing paid. If there is a paid one, suspend this account, turn automatic licences off properly, and make another.
5. **If your domain makes everybody use 2-Step Verification,** set it up for this account now. A new account has a day or so of grace, and then the laptop refuses it.
6. In a private window on your own computer, sign in once at accounts.google.com as the pretend child. A welcome page is normal. If Google asks for a birthday, a face or an ID, close it and stop.

## Decide where homework lives

A free account has no storage of its own. It may borrow from a paid Google Workspace plan on the same domain, but some people have found that it cannot. Choose one:

- **Leave documents in an account the child already has,** and open it beside the new one. That needs the second-accounts row in [the policies](setup-policies.html) left open. **Unproven:** nobody has tried this with an account that Family Link looks after.
- **Keep them in the new account.** Make a document, type in it, sign out and in, and check that the words are still there. Do the same a week later, and again after 15 days. **Move no real child’s documents until all three have worked.** **Unproven.**
- **Share documents from a parent’s account.** They then use the parent’s storage.

Leave Google Classroom in the school’s own account.
