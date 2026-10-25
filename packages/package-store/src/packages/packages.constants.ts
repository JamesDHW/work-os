/** Git URLs a package may be cloned from; anything starting with "-" would be read by git as an option. */
export const GIT_URL_PATTERN = /^(?:https:\/\/|ssh:\/\/|file:\/\/|git@)[^\s]+$/u;

export const CLONE_FOLDER_PREFIX = ".adding-";
