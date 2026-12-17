import { execFileSync as runCommand } from 'node:child_process';

/**
 * @returns The trimmed stdout of WP-CLI.
 */
export const wp = (...args: string[]): string => {
    return runCommand('wp', args, { encoding: 'utf8' }).trim();
};

/**
 * @returns The decoded option value, or `false` when the option does not exist.
 */
export const getOption = (option: string): unknown => {
    const php = `echo wp_json_encode(get_option(${JSON.stringify(option)}));`;
    const output = wp('eval', php);

    return JSON.parse(output);
};

/**
 * Use this for secret options, so the value does not show in logs or reports.
 */
export const hasOption = (option: string): boolean => {
    const php = `echo get_option(${JSON.stringify(option)}) === false ? 'false' : 'true';`;

    return wp('eval', php) === 'true';
};
