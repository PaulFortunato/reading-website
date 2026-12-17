#!/usr/bin/perl
# Repair problems in the static copy that come from Wix (dead links, placeholder content,
# duplicate <h1>s). Safe to run more than once. Run by update.sh after convert.pl.
# usage: perl tools/post-fix.pl <site-root>
use strict; use warnings;

my $root = shift or die "usage: post-fix.pl <site-root>\n";
my $SITE = 'https://www.readingbooksinitiative.com';
my $EMAIL = 'admin@readingbooksinitiative.com';

for my $f (split /\n/, `find '$root' -name index.html -not -path '*/.git/*' -not -path '*/tools/*'`) {
  open my $fh, '<', $f or die "$f: $!"; local $/; my $h = <$fh>; close $fh;
  my $orig = $h;
  (my $rel = $f) =~ s{^\Q$root\E/?}{};
  my $depth = () = $rel =~ m{/}g;
  my $up = '../' x $depth;

  # Wix served phones a separate mobile site; this copy has only the desktop one, fixed at 980px.
  # Use the device's width; the phone layout is in css/static-fixes.css.
  $h =~ s{<meta name="viewport" content="width=980" id="wixDesktopViewport">}{<meta name="viewport" content="width=device-width, initial-scale=1" id="wixDesktopViewport">};

  # One <h1> per page: the site name in the header is a paragraph when the page has its own <h1>.
  # Wix styles these by class, so the look does not change.
  my $h1s = () = $h =~ /<h1\b/g;
  if ($h1s > 1) {
    $h =~ s{<h1(\s+class="font_6 wixui-rich-text__text"[^>]*>\s*<a\b[^>]*>The Reading Books Initiative</a>\s*)</h1>}{<p$1</p>};
  }
  # Activities page: "Services" is a section heading under "Upcoming Events".
  $h =~ s{<h1(\s+class="font_0 wixui-rich-text__text"[^>]*>Services)</h1>}{<h2$1</h2>};

  # Wix template placeholders: social icons that point at Wix's own accounts.
  $h =~ s{<li\b[^>]*>\s*<a\b[^>]*href="https://www\.(?:facebook|twitter|instagram)\.com/wix"[^>]*>.*?</a>\s*</li>}{}gs;
  $h =~ s{<li\b[^>]*>\s*<a\b[^>]*href="https://www\.linkedin\.com/company/wix-com"[^>]*>.*?</a>\s*</li>}{}gs;

  # Images whose src holds a whole srcset ("a.jpg 1x, b.jpg 2x") are invalid: keep the first URL.
  $h =~ s{(<img\b[^>]*?\ssrc=")(\S+) \d+(?:\.\d+)?[xw],[^"]*"}{$1$2"}g;

  # Decorative circle and shape graphics: empty alt so screen readers skip them.
  $h =~ s{(<img\b[^>]*?)alt="(?:circle|shapes)"([^>]*?src="[^"]*(?:61cf18dad6cc|8489c44f8411)\.png")}{$1alt=""$2}g;
  $h =~ s{(<img\b[^>]*?src="[^"]*(?:61cf18dad6cc|8489c44f8411)\.png"[^>]*?)alt="(?:circle|shapes)"}{$1alt=""}g;

  # Link with a stray &nbsp; in its address.
  $h =~ s{href="https://catherineproject\.org/&nbsp;"}{href="https://catherineproject.org/"}g;

  # Wix booking calendar does not exist outside Wix: send visitors to the local event pages.
  $h =~ s{href="\Q$SITE\E/booking-calendar/([\w-]+)"}{href="${up}service-page/$1/"}g;

  # Booking pages are for past (2025) sessions and Wix's booking system is gone.
  # Service pages: "Book Now" buttons become links to the Activities & Events page.
  $h =~ s{<button([^>]*?) data-hook="(book-button-[\w-]+)"([^>]*)><span([^>]*)>Book Now</span></button>}{
    my ($a, $hook, $b, $span) = ($1, $2, $3, $4);
    my $attrs = "$a$b"; $attrs =~ s/\s(?:role|type|tabindex|aria-disabled)="[^"]*"//g;
    qq{<a href="${up}copy-of-activities/"$attrs data-hook="$hook"><span$span>See upcoming events</span></a>}
  }ge;
  # Book Online list: each "Book Now" already opens the session's page; say what it does.
  $h =~ s{(<a [^>]*data-hook="book-button-button"[^>]*?)aria-label="Book Now ([^"]*)"([^>]*)><span([^>]*)>Book Now</span></a>}{$1aria-label="Details: $2"$3><span$4>Details</span></a>}g;
  $h =~ s{(<a [^>]*data-hook="book-button-button"[^>]*?) role="button" tabindex="0" type="button"}{$1}g;

  # About Us "Join us" button pointed at the Wix booking list: send it to the events page.
  $h =~ s{(<a\b[^>]*href=")\.\./book-online/("[^>]*>(?:(?!</a>).)*JOIN US)}{$1../copy-of-activities/$2}gs;

  # Event list: the event titles were Wix "expand" toggles with no address. Link them to the event page.
  if ($h =~ /class="WFgzOI"[^>]*role="button"/) {
    my @events = $h =~ m{href="\.\./event-details/([\w-]+)/"}g;
    my %seen; @events = grep { !$seen{$_}++ } @events;
    my $i = 0;
    $h =~ s{<a class="WFgzOI" aria-expanded="false" role="button" tabindex="0">}{
      $i < @events ? '<a class="WFgzOI" href="../event-details/' . $events[$i++] . '/">' : $&
    }ge;
  }

  # Contact form: Wix sent it to its own servers. Without JS it now opens an email to the site;
  # js/site.js turns it into a tidy pre-filled email.
  $h =~ s{<form id="(comp-[\w]+)" class="([^"]*wixui-form[^"]*)">}{<form id="$1" class="$2" action="mailto:$EMAIL" method="post" enctype="text/plain">};
  $h =~ s{<textarea id="(textarea_comp-mmi967vj1)"(?![^>]*\bname=)}{<textarea name="message" id="$1"};

  next if $h eq $orig;
  open $fh, '>', $f or die; print $fh $h; close $fh;
  print "fixed $rel\n";
}
