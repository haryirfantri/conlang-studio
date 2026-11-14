import Collapse from 'flowbite/lib/esm/components/collapse/index.js';

const disclosure = (trigger, panel, options) => new Collapse(panel, trigger, options);
const menuButton = document.getElementById('workspaceMenu');
const workspace = disclosure(menuButton, document.getElementById('workspaceNav'));
const helpButton = document.getElementById('storageHelp');
const helpPanel = document.getElementById('storageHelpPanel');
const storageHelp = disclosure(helpButton, helpPanel);
let filters;

function closeOnEscape(trigger, panel, control) {
  function close(event) {
    if (event.key !== 'Escape' || trigger.getAttribute('aria-expanded') !== 'true') return;
    control.collapse();
    trigger.focus();
    event.preventDefault();
  }
  trigger.onkeydown = close;
  panel.onkeydown = close;
}

closeOnEscape(helpButton, helpPanel, storageHelp);
document.addEventListener('click', (event) => {
  if (!helpPanel.contains(event.target) && !helpButton.contains(event.target)) storageHelp.collapse();
});

window.AtelierControls = {
  closeMenu() {
    workspace.collapse();
  },
  closeHelp() {
    storageHelp.collapse();
  },
  releaseFilters() {
    filters?.destroyAndRemoveInstance();
    filters = undefined;
  },
  bindFilters(trigger, panel, onChange) {
    this.releaseFilters();
    filters = disclosure(trigger, panel, {
      onCollapse: () => onChange(false),
      onExpand: () => onChange(true),
    });
    closeOnEscape(trigger, panel, filters);
  },
};
