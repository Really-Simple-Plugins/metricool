import { execFileSync as runCommand } from 'node:child_process';

/**
 * Runs a WP-CLI command on the E2E site, for example `wp('option', 'get', 'home')`.
 * Use this for site setup, not for steps that a user does in the browser.
 *
 * @param args WP-CLI arguments, without the leading `wp`.
 * @returns The trimmed stdout of WP-CLI.
 */
export const wp = (...args: string[]): string => {
    return runCommand('wp', args, { encoding: 'utf8' }).trim();
};

/**
 * Reads a WordPress option with `get_option()`. Use this to check a value that
 * the plugin stored. For secret options, use {@link hasOption}.
 *
 * @param option WordPress option name.
 * @returns The decoded option value, or `false` when the option does not exist.
 */
export const getOption = (option: string): unknown => {
    const php = `echo wp_json_encode(get_option(${JSON.stringify(option)}));`;
    const output = wp('eval', php);

    return JSON.parse(output);
};

/**
 * Returns whether a WordPress option exists. Use this for secret options, so the
 * value does not show in logs or reports.
 *
 * @param option WordPress option name.
 * @returns `true` when `get_option()` does not return `false`.
 */
export const hasOption = (option: string): boolean => {
    const php = `echo get_option(${JSON.stringify(option)}) === false ? 'false' : 'true';`;

    return wp('eval', php) === 'true';
};
