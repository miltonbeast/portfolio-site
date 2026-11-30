/*
 * Firebird concept demo: a small renderer for the page templates.
 *
 * Each page was designed as a template with {{holes}}, <sc-if> and <sc-for>
 * blocks plus a Component class that supplies the values. The build script
 * (scripts/build-firebird.mjs) turns each template into a JSON tree, and this
 * file turns that tree into Preact elements so the pages work as a real site.
 *
 * Styles are applied through Preact, which writes them with the CSS object
 * model, so the site's strict content security policy (no inline styles) holds.
 */
(function () {
  'use strict';
  var preact = window.preact;
  var h = preact.h;

  function lookup(path, scope) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (path === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    if (/^'.*'$|^".*"$/.test(path)) return path.slice(1, -1);
    var parts = path.split('.');
    var value = scope[parts[0]];
    for (var i = 1; i < parts.length; i++) {
      if (value == null) return undefined;
      value = value[parts[i]];
    }
    return value;
  }

  var WHOLE = /^\s*\{\{([^}]*)\}\}\s*$/;
  var HOLE = /\{\{([^}]*)\}\}/g;

  // "{{x}}" alone gives the raw value (a number, a function); mixed text gives a string.
  function fill(text, scope) {
    if (text.indexOf('{{') < 0) return text;
    var whole = text.match(WHOLE);
    if (whole) return lookup(whole[1], scope);
    return interpolate(text, scope);
  }

  // Text always becomes a string, keeping the spaces around each hole.
  function interpolate(text, scope) {
    if (text.indexOf('{{') < 0) return text;
    return text.replace(HOLE, function (_, path) {
      var v = lookup(path, scope);
      return v == null ? '' : String(v);
    });
  }

  function truthy(v) {
    return !(v === false || v == null || v === 0 || v === '' || v === 'false');
  }

  function build(node, scope, out) {
    if (typeof node === 'string') {
      out.push(interpolate(node, scope));
      return;
    }
    var i;
    if (node.t === 'sc-if') {
      if (truthy(fill(node.a.value || '', scope))) for (i = 0; i < node.c.length; i++) build(node.c[i], scope, out);
      return;
    }
    if (node.t === 'sc-for') {
      var list = fill(node.a.list || '', scope) || [];
      var as = node.a.as || 'item';
      for (var n = 0; n < list.length; n++) {
        var inner = Object.create(scope);
        inner[as] = list[n];
        inner.$index = n;
        for (i = 0; i < node.c.length; i++) build(node.c[i], inner, out);
      }
      return;
    }
    var props = {};
    for (var name in node.a) {
      if (name.indexOf('hint-') === 0) continue;
      props[name] = fill(node.a[name], scope);
    }
    var kids = [];
    for (i = 0; i < node.c.length; i++) build(node.c[i], scope, kids);
    out.push(h.apply(null, [node.t, props].concat(kids)));
  }

  // Tell visitors plainly that buttons with nowhere to go, and forms, are part of a concept.
  function toast(message) {
    var el = document.getElementById('concept-toast');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { el.hidden = true; }, 4000);
  }

  document.addEventListener('submit', function (event) {
    event.preventDefault();
    toast('This is a concept site, so nothing was sent.');
  });
  document.addEventListener('click', function (event) {
    if (!event.target.closest) return;
    if (event.target.closest('a[href="#"]')) {
      event.preventDefault();
      toast('This is a concept site, so this link does not go anywhere yet.');
    } else if (event.target.closest('form button')) {
      event.preventDefault();
      toast('This is a concept site, so nothing was sent.');
    }
  });

  window.FB = {
    mount: function (template, defineLogic, defaults) {
      function DCLogic(props) { preact.Component.call(this, props); }
      DCLogic.prototype = Object.create(preact.Component.prototype);
      DCLogic.prototype.constructor = DCLogic;
      DCLogic.prototype.render = function () {
        var out = [];
        var vals = this.renderVals ? this.renderVals() : {};
        for (var i = 0; i < template.length; i++) build(template[i], vals, out);
        return out;
      };
      var Page = defineLogic(DCLogic);
      preact.render(h(Page, defaults), document.getElementById('app'));
    },
  };
})();
