/**
 * Signs that a server may read this path as another one: dots, slashes and the like in code, or a letter or digit in code,
 * which no browser writes for itself. An ordinary homework address has none of them.
 */
const odd = /%(2e|2f|5c|25|3b|0\d|1\d|3\d|[46][1-9a-f]|[57][0-9a]|2d|5f|7e)|[;\\]|\/\//i;
export const isOddPath = (path: string): boolean => odd.test(path);
